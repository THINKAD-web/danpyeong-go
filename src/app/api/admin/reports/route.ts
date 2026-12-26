import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { denyIfNotAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

const Body = z.object({ itemId: z.string().max(60), done: z.boolean() });

// POST /api/admin/reports — 문항의 신고를 처리함·다시 열기로 바꾼다
export async function POST(req: NextRequest) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "입력값을 확인해 주세요." }, { status: 400 });
  const { itemId, done } = parsed.data;
  const { count } = await prisma.questionReport.updateMany({
    where: { itemId, doneAt: done ? null : { not: null } },
    data: { doneAt: done ? new Date() : null },
  });
  return NextResponse.json({ count });
}
