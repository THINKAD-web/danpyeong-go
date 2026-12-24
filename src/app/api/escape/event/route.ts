import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ESCAPE_GAMES, isOpen } from "@/lib/escape/games";
import { kstDay } from "@/lib/kst";
import { prisma } from "@/lib/prisma";

const Body = z.object({ id: z.string(), event: z.enum(["start", "clear"]) });

// POST /api/escape/event — 방탈출 시작·성공 횟수. 날짜·게임별 합계만 올리고 누가 했는지는 남기지 않는다.
// 로그인 없이 받으므로 참고용 숫자다 (경품 지급 근거로 쓰지 말 것).
export async function POST(req: NextRequest) {
  const done = () => new NextResponse(null, { status: 204 });
  if (process.env.VERCEL_ENV === "preview") return done(); // 미리보기에서 해 본 횟수는 빼기
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  const game = parsed.success && ESCAPE_GAMES.find((g) => g.id === parsed.data.id);
  if (!parsed.success || !game || !isOpen(game)) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const field = parsed.data.event === "start" ? "starts" : "clears";
  const key = { day: kstDay(), gameId: game.id };
  try {
    await prisma.escapeDailyStat.upsert({
      where: { day_gameId: key },
      create: { ...key, [field]: 1 },
      update: { [field]: { increment: 1 } },
    });
  } catch (e) {
    // 집계 실패가 게임을 막지 않게 한다
    console.error("[escape-event]", e instanceof Error ? e.message.slice(-200) : e);
  }
  return done();
}
