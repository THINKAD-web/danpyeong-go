import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkPlayShortCodeRateLimit, clientIpFromHeaders } from "@/lib/play-rate-limit";
import { findPracticeItem } from "@/lib/practice-bank";
import { prisma } from "@/lib/prisma";
import { REASON_KEYS } from "@/lib/question-report";

const Body = z.object({ itemId: z.string().max(60), reason: z.enum(REASON_KEYS) });
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// POST /api/practice/report — 공개 문제 오류 신고. 문항·이유별 횟수만 올리고 누가 신고했는지는 남기지 않는다.
export async function POST(req: NextRequest) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("Forbidden", 403);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !findPracticeItem(parsed.data.itemId)) return fail("Bad request", 400);
  if (process.env.VERCEL_ENV === "preview") return new NextResponse(null, { status: 204 }); // 미리보기에서 눌러 본 것은 빼기
  try {
    // 한 교실이 같은 인터넷을 쓰므로 넉넉하게 둔다
    const limited = await checkPlayShortCodeRateLimit(`report:${clientIpFromHeaders(req.headers)}`, { limit: 30 });
    if (!limited.ok) return fail(limited.error, 429);
    const { itemId, reason } = parsed.data;
    await prisma.$executeRaw`
      INSERT INTO "QuestionReport" ("itemId", "reason") VALUES (${itemId}, ${reason})
      ON CONFLICT ("itemId", "reason") DO UPDATE SET
        "count" = CASE WHEN "QuestionReport"."doneAt" IS NULL THEN "QuestionReport"."count" + 1 ELSE 1 END,
        "firstAt" = CASE WHEN "QuestionReport"."doneAt" IS NULL THEN "QuestionReport"."firstAt" ELSE CURRENT_TIMESTAMP END,
        "lastAt" = CURRENT_TIMESTAMP,
        "doneAt" = NULL`;
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("[practice-report]", e instanceof Error ? e.message.slice(-200) : e);
    return fail("잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요.", 500);
  }
}
