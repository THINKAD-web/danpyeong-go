import { NextRequest, NextResponse } from "next/server";
import { denyIfNotAdmin } from "@/lib/admin-api";
import { fail } from "@/lib/event/api";
import { EventInput } from "@/lib/event/rules";
import { createEvent } from "@/lib/event/store";

// POST /api/admin/events — 이벤트 만들기 (작성 중 상태)
export async function POST(req: NextRequest) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;
  const parsed = EventInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  return NextResponse.json({ id: (await createEvent(parsed.data)).id });
}
