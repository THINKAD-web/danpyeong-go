// 이벤트 응모 규칙 — DB 를 쓰지 않는 부분. 날짜는 모두 한국 시간 YYYY-MM-DD 문자열로 비교한다.
import { z } from "zod";

// 헷갈리는 글자(0 O 1 I L)는 뺀다
export const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

export function makeCode(rand: (max: number) => number): string {
  return Array.from({ length: CODE_LENGTH }, () => CODE_CHARS[rand(CODE_CHARS.length)]).join("");
}
export function normalizeCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/[\s-]/g, "");
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_CHARS.includes(c)) ? code : null;
}
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

export function normalizePhone(raw: string): string | null {
  const n = raw.replace(/\D/g, "").replace(/^82/, "0");
  return /^010\d{8}$/.test(n) ? n : null;
}
export const formatPhone = (p: string) => `${p.slice(0, 3)}-${p.slice(3, 7)}-${p.slice(7)}`;
export const maskPhone = (p: string) => `${p.slice(0, 3)}-****-${p.slice(7)}`;

export type Prize = { name: string; item: string; count: number };
const PrizeSchema = z.object({
  name: z.string().trim().min(1, "상 이름을 적어 주세요.").max(30),
  item: z.string().trim().min(1, "경품을 적어 주세요.").max(60),
  count: z.number().int().min(1, "당첨 인원은 1명 이상이어야 해요.").max(1000),
});
const Day = z.string().refine((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s), "날짜를 골라 주세요.");

export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);
export const MAX_KEEP_DAYS = 90;

export const EventInput = z
  .object({
    title: z.string().trim().min(1, "이벤트 이름을 적어 주세요.").max(60),
    summary: z.string().trim().min(1, "소개 글을 적어 주세요.").max(500),
    notes: z.string().trim().max(2000),
    prizes: z.array(PrizeSchema).min(1, "경품을 하나 이상 넣어 주세요.").max(10),
    startDay: Day,
    endDay: Day,
    announceDay: Day,
    deleteDay: Day,
  })
  .superRefine((e, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (e.endDay < e.startDay) bad("endDay", "마감일이 시작일보다 빨라요.");
    if (e.announceDay <= e.endDay) bad("announceDay", "발표일은 마감일 다음 날부터 고를 수 있어요.");
    if (e.deleteDay < e.announceDay) bad("deleteDay", "정보 삭제일이 발표일보다 빨라요.");
    if (e.deleteDay > addDays(e.endDay, MAX_KEEP_DAYS)) bad("deleteDay", `전화번호는 마감 후 ${MAX_KEEP_DAYS}일 안에 지워야 해요.`);
  });
export type EventInput = z.infer<typeof EventInput>;

export function parsePrizes(raw: unknown): Prize[] {
  const r = z.array(PrizeSchema).safeParse(raw);
  return r.success ? r.data : [];
}

export type EventStage = "draft" | "paused" | "upcoming" | "active" | "ended" | "drawn" | "announced" | "purged";
type StageFields = { status: string; startDay: string; endDay: string; drawnAt: Date | null; announcedAt: Date | null; purgedAt: Date | null };
export function stageOf(e: StageFields, today: string): EventStage {
  if (e.purgedAt) return "purged";
  if (e.status === "DRAFT") return "draft";
  if (e.announcedAt) return "announced";
  if (e.drawnAt) return "drawn";
  if (today > e.endDay) return "ended";
  if (e.status === "PAUSED") return "paused";
  return today < e.startDay ? "upcoming" : "active";
}
export const STAGE_LABEL: Record<EventStage, string> = {
  draft: "작성 중", paused: "응모 멈춤", upcoming: "공개 예정", active: "응모 받는 중", ended: "마감 · 추첨 전", drawn: "추첨 완료 · 발표 전", announced: "당첨 발표", purged: "종료 · 정보 삭제됨",
};

/** 앞의 상부터 차례로 뽑는다. 응모자가 모자라면 뒤의 상은 비운다. 한 사람은 한 번만 당첨된다 */
export function pickWinners(ids: string[], counts: number[], rand: (max: number) => number): { id: string; prize: number }[] {
  const pool = [...ids];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const slots = counts.flatMap((n, prize) => Array.from({ length: n }, () => prize));
  return slots.slice(0, pool.length).map((prize, i) => ({ id: pool[i], prize }));
}

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
/** "3월 2일(화)" */
export function dayLabel(day: string): string {
  const d = new Date(day);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEK[d.getUTCDay()]})`;
}
