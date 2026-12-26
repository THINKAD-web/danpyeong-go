import type { NextRequest } from "next/server";
import { z } from "zod";
import { isPreview, publicEventApi } from "@/lib/event/api";
import { normalizeCode, normalizePhone } from "@/lib/event/rules";
import { cancelEntry, enter, EventError } from "@/lib/event/store";

const Code = z.string().max(20).transform((v, ctx) => {
  const code = normalizeCode(v);
  if (!code) ctx.addIssue({ code: "custom", message: "응모 코드 8자리를 확인해 주세요." });
  return code ?? "";
});
const Entry = z.object({
  code: Code,
  phone: z.string().max(30).transform((v, ctx) => {
    const phone = normalizePhone(v);
    if (!phone) ctx.addIssue({ code: "custom", message: "휴대전화 번호를 확인해 주세요. (010으로 시작하는 11자리)" });
    return phone ?? "";
  }),
  guardian: z.literal(true, { message: "보호자 확인에 체크해 주세요." }),
  privacy: z.literal(true, { message: "개인정보 수집·이용에 동의해 주세요." }),
});

const blockPreview = () => {
  if (isPreview()) throw new EventError("미리보기 사이트에서는 응모할 수 없어요.");
};

// POST /api/event/entry — 보호자 응모
export function POST(req: NextRequest) {
  return publicEventApi(req, { name: "entry", perMinute: 15, body: Entry }, async ({ code, phone }) => {
    blockPreview();
    await enter(code, phone);
    return { ok: true };
  });
}

// DELETE /api/event/entry — 추첨 전 응모 취소 (전화번호 삭제)
export function DELETE(req: NextRequest) {
  return publicEventApi(req, { name: "entry", perMinute: 15, body: z.object({ code: Code }) }, async ({ code }) => {
    blockPreview();
    await cancelEntry(code);
    return { ok: true };
  });
}
