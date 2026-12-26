import { NextResponse } from "next/server";
import { dayLabel } from "@/lib/event/rules";
import { activeEvent } from "@/lib/event/store";

export const dynamic = "force-dynamic";

// GET /api/event/current — 방탈출 목록의 이벤트 안내 띠. 개인정보가 없어 1분간 함께 쓴다
export async function GET() {
  const event = await activeEvent().catch(() => null);
  return NextResponse.json(event && { title: event.title, until: dayLabel(event.endDay) }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
}
