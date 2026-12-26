import type { NextRequest } from "next/server";
import { z } from "zod";
import { publicEventApi } from "@/lib/event/api";
import { normalizeCode } from "@/lib/event/rules";
import { checkEntry, EventError } from "@/lib/event/store";

// POST /api/event/check — 응모 코드로 내 응모와 당첨 여부 확인 (전화번호는 돌려주지 않는다)
export function POST(req: NextRequest) {
  return publicEventApi(req, { name: "check", perMinute: 15, body: z.object({ code: z.string().max(20) }) }, async (body) => {
    const code = normalizeCode(body.code);
    const found = code && (await checkEntry(code));
    if (!found) throw new EventError("응모 코드를 찾지 못했어요. 글자를 다시 확인해 주세요.");
    return found;
  });
}
