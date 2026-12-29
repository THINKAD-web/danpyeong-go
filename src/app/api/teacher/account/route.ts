import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { currentTeacher } from "@/lib/auth";
import { deleteTeacherDataByClerkId } from "@/lib/teacher-deletion";

// DELETE /api/teacher/account
// 교사 본인 회원 탈퇴 — DB 파기 후 Clerk 사용자 삭제.
// Clerk user.deleted 웹훅은 이미 DB에 없으면 idempotent 200으로 끝난다.
export async function DELETE() {
  try {
    const teacher = await currentTeacher();
    const clerkId = teacher.id;

    const { found, summary } = await deleteTeacherDataByClerkId(clerkId);
    if (found) {
      console.warn(
        `[DELETE /api/teacher/account] clerkId=${clerkId} summary=${JSON.stringify(summary)}`
      );
    }

    try {
      await (await clerkClient()).users.deleteUser(clerkId);
    } catch (err) {
      if (isClerkAPIResponseError(err) && err.status === 404) {
        console.info(`[DELETE /api/teacher/account] clerkId=${clerkId} already gone in Clerk`);
      } else {
        console.error("[DELETE /api/teacher/account] Clerk delete failed", err);
        return NextResponse.json(
          { error: "인증 계정 삭제에 실패했습니다. 잠시 후 다시 시도하거나 고객센터로 문의해 주세요." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("[DELETE /api/teacher/account]", err);
    return NextResponse.json({ error: "회원 탈퇴 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}