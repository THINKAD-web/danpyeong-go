import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AccessError, currentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const Body = z.object({ role: z.enum(["TEACHER", "ADMIN"]) });

// PATCH /api/admin/users/[userId] — 관리자 지정·해제
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  let admin;
  try {
    admin = await currentAdmin();
  } catch (e) {
    if (e instanceof AccessError) return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
    throw e;
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });

  const { userId } = await params;
  const target = await prisma.user.findUnique({ where: { id: userId }, select: { clerkId: true } });
  if (!target) return NextResponse.json({ error: "교사를 찾을 수 없습니다." }, { status: 404 });
  // 본인은 못 바꾸므로 관리자가 한 명도 없게 되는 일이 없다
  if (target.clerkId === admin.id) return NextResponse.json({ error: "본인의 권한은 바꿀 수 없습니다." }, { status: 409 });

  await prisma.user.update({ where: { id: userId }, data: { role: parsed.data.role } });
  console.info(`[admin] 권한 변경 user=${userId} role=${parsed.data.role}`);
  return NextResponse.json({ role: parsed.data.role });
}
