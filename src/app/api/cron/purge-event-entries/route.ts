import { NextRequest, NextResponse } from "next/server";
import { purgeExpired } from "@/lib/event/store";

export const dynamic = "force-dynamic";

// GET /api/cron/purge-event-entries — 매일 새벽, 삭제일이 지난 이벤트의 전화번호를 지운다 (Vercel Cron 전용)
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json({ success: true, purged: await purgeExpired() });
  } catch (e) {
    console.error("[purge-event-entries]", e);
    return NextResponse.json({ error: "purge failed" }, { status: 500 });
  }
}
