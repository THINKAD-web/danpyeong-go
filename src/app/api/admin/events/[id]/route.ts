import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { denyIfNotAdmin } from "@/lib/admin-api";
import { fail } from "@/lib/event/api";
import { EventInput } from "@/lib/event/rules";
import * as store from "@/lib/event/store";

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["publish", "unpublish", "pause", "resume", "draw", "announce", "purge", "delete"]) }),
  z.object({ action: z.literal("update"), data: z.unknown() }),
  z.object({ action: z.literal("redraw"), entryId: z.string() }),
  z.object({ action: z.literal("sent"), entryId: z.string(), sent: z.boolean() }),
]);

// POST /api/admin/events/[id] — 이벤트 수정·공개·추첨·발표·발송 표시
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;
  const { id } = await params;
  const parsed = Action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("입력값이 올바르지 않습니다.");
  const a = parsed.data;
  try {
    let message = "저장했어요.";
    switch (a.action) {
      case "update": {
        const input = EventInput.safeParse(a.data);
        if (!input.success) return fail(input.error.issues[0].message);
        await store.updateEvent(id, input.data);
        break;
      }
      case "publish": await store.publishEvent(id); message = "공개했어요."; break;
      case "unpublish": await store.unpublishEvent(id); message = "작성 중으로 되돌렸어요."; break;
      case "pause": await store.pauseEvent(id, true); message = "응모를 멈췄어요."; break;
      case "resume": await store.pauseEvent(id, false); message = "응모를 다시 받아요."; break;
      case "draw": message = `${await store.drawEvent(id)}명을 뽑았어요.`; break;
      case "announce": await store.announceEvent(id); message = "당첨을 발표했어요."; break;
      case "redraw": message = (await store.redrawEntry(id, a.entryId)) ? "당첨을 취소하고 새로 한 명을 뽑았어요." : "당첨을 취소했어요. 더 뽑을 응모자가 없어요."; break;
      case "sent": await store.markSent(id, a.entryId, a.sent); message = a.sent ? "보냄으로 표시했어요." : "보냄 표시를 풀었어요."; break;
      case "purge": message = `응모 정보 ${await store.purgeEvent(id, true)}건을 지웠어요.`; break;
      case "delete": await store.deleteEvent(id); message = "지웠어요."; break;
    }
    console.info(`[admin] 이벤트 ${a.action} event=${id}`);
    return NextResponse.json({ message });
  } catch (e) {
    if (e instanceof store.EventError) return fail(e.message, 409);
    throw e;
  }
}
