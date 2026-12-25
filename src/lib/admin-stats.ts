import { Prisma } from "@prisma/client";
import { getLimits } from "./ai-rate-limit";
import { ESCAPE_GAMES, isOpen, openLabel } from "./escape/games";
import { kstDay, kstDayStart, kstDays } from "./kst";
import { prisma } from "./prisma";

export const TREND_DAYS = 14;
export type Point = { day: string; count: number };

type DayTable = "User" | "Test" | "Attempt" | "AiUsageLog";
type DayColumn = "createdAt" | "submittedAt";

/** 날짜별 건수 (한국 시간). DB 의 timestamp 는 UTC 로 저장돼 있다. 표·열 이름은 위 목록의 고정 값만 들어온다 */
async function perDay(table: DayTable, column: DayColumn, days: string[], since: Date): Promise<Point[]> {
  const col = Prisma.raw(`"${column}"`);
  const rows = await prisma.$queryRaw<Point[]>`
    SELECT to_char(${col} + interval '9 hours', 'YYYY-MM-DD') AS day, count(*)::int AS count
    FROM ${Prisma.raw(`"${table}"`)} WHERE ${col} >= ${since} GROUP BY 1`;
  const map = new Map(rows.map((r) => [r.day, r.count]));
  return days.map((day) => ({ day, count: map.get(day) ?? 0 }));
}

export async function getEscapeStats(days: string[]) {
  const rows = await prisma.escapeDailyStat.findMany().catch((e) => {
    // 표를 아직 만들지 않은 DB — 나머지 현황은 그대로 보여 준다
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2021") return null;
    throw e;
  });
  const sum = (list: { starts: number; clears: number }[]) => ({
    starts: list.reduce((s, r) => s + r.starts, 0),
    clears: list.reduce((s, r) => s + r.clears, 0),
  });
  const week = new Set(days.slice(-7));
  return {
    ready: rows !== null,
    trend: days.map((day) => ({ day, count: sum((rows ?? []).filter((r) => r.day === day)).starts })),
    games: ESCAPE_GAMES.map((g) => {
      const mine = (rows ?? []).filter((r) => r.gameId === g.id);
      return {
        id: g.id,
        title: g.title,
        grade: g.grade,
        openText: isOpen(g) ? null : openLabel(g.openAt!),
        ...sum(mine),
        weekStarts: sum(mine.filter((r) => week.has(r.day))).starts,
      };
    }),
  };
}

export async function getAdminStats() {
  const days = kstDays(TREND_DAYS);
  const since = kstDayStart(TREND_DAYS - 1);
  const today = kstDayStart();
  const week = kstDayStart(6);

  const [teachers, tests, published, questions, submitted, users, testsTrend, attempts, ai, aiToday, aiWeek, aiAll, aiByUser, byUnit, escape] =
    await Promise.all([
      prisma.user.count(),
      prisma.test.count(),
      prisma.test.count({ where: { publishedAt: { not: null } } }),
      prisma.question.count({ where: { isArchived: false } }),
      prisma.attempt.count({ where: { status: "SUBMITTED" } }),
      perDay("User", "createdAt", days, since),
      perDay("Test", "createdAt", days, since),
      perDay("Attempt", "submittedAt", days, since),
      perDay("AiUsageLog", "createdAt", days, since),
      prisma.aiUsageLog.aggregate({ where: { createdAt: { gte: today } }, _count: { id: true }, _sum: { questionCount: true } }),
      prisma.aiUsageLog.count({ where: { createdAt: { gte: week } } }),
      prisma.aiUsageLog.aggregate({ _count: { id: true }, _sum: { questionCount: true } }),
      prisma.aiUsageLog.groupBy({
        by: ["userId"],
        _count: { id: true },
        _sum: { questionCount: true },
        orderBy: { _count: { id: "desc" } },
        take: 5,
      }),
      prisma.question.groupBy({
        by: ["unitId"],
        _count: { id: true },
        where: { isArchived: false },
        orderBy: { _count: { id: "desc" } },
        take: 8,
      }),
      getEscapeStats(days),
    ]);

  const [units, aiUsers] = await Promise.all([
    prisma.unit.findMany({
      where: { id: { in: byUnit.map((u) => u.unitId) } },
      select: { id: true, name: true, term: true, subject: { select: { name: true, grade: true } } },
    }),
    prisma.user.findMany({ where: { id: { in: aiByUser.map((u) => u.userId) } }, select: { id: true, name: true, email: true } }),
  ]);
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const userMap = new Map(aiUsers.map((u) => [u.id, u.name || u.email || "이름 없음"]));

  return {
    totals: { teachers, tests, published, questions, submitted },
    trends: { users, tests: testsTrend, attempts, ai, escape: escape.trend },
    escape,
    ai: {
      today: aiToday._count.id,
      todayQuestions: aiToday._sum.questionCount ?? 0,
      week: aiWeek,
      total: aiAll._count.id,
      totalQuestions: aiAll._sum.questionCount ?? 0,
      limit: getLimits().global,
      byUser: aiByUser.map((u) => ({
        id: u.userId,
        name: userMap.get(u.userId) ?? "이름 없음",
        calls: u._count.id,
        questions: u._sum.questionCount ?? 0,
      })),
    },
    byUnit: byUnit.map((q) => {
      const u = unitMap.get(q.unitId);
      return { id: q.unitId, name: u ? `${u.subject.grade}학년 ${u.subject.name} ${u.term}학기 ${u.name}` : "삭제된 단원", count: q._count.id };
    }),
  };
}

export const TEACHERS_PER_PAGE = 30;

export async function findTeachers(q: string, page: number) {
  const where: Prisma.UserWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }
    : {};
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * TEACHERS_PER_PAGE,
      take: TEACHERS_PER_PAGE,
      select: {
        id: true,
        clerkId: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        tests: { select: { updatedAt: true, _count: { select: { attempts: { where: { status: "SUBMITTED" } } } } } },
        aiUsageLogs: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
        _count: { select: { aiUsageLogs: true } },
      },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / TEACHERS_PER_PAGE)),
    teachers: rows.map((u) => ({
      id: u.id,
      clerkId: u.clerkId,
      name: u.name || "이름 없음",
      email: u.email,
      role: u.role,
      joined: kstDay(u.createdAt),
      lastUsed: kstDay(new Date(Math.max(+u.createdAt, ...u.tests.map((t) => +t.updatedAt), ...u.aiUsageLogs.map((l) => +l.createdAt)))),
      tests: u.tests.length,
      attempts: u.tests.reduce((s, t) => s + t._count.attempts, 0),
      aiCalls: u._count.aiUsageLogs,
    })),
  };
}
