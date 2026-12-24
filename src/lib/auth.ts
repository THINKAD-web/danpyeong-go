// ============================================================
// Clerk 실인증 — @clerk/nextjs v7
// currentTeacher()는 서버 전용(Server Component / API Route)
// 학생 /play 경로는 인증 없이 그대로 유지
// ============================================================

import "server-only";

import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { prisma } from "./prisma";
import { relinkTeacher, type RelinkDeps } from "./relink-teacher";

export type TeacherSession = {
  id: string;       // Clerk userId (= User.clerkId in DB)
  name: string;
  email: string;
  role: "TEACHER" | "ADMIN";
};

const relinkDeps: RelinkDeps = {
  findByClerkId: (clerkId) => prisma.user.findUnique({ where: { clerkId }, select: { id: true } }),
  findByEmail: (email) => prisma.user.findUnique({ where: { email }, select: { id: true, clerkId: true } }),
  existsInClerk: async (clerkId) => {
    try {
      await (await clerkClient()).users.getUser(clerkId);
      return true;
    } catch (err) {
      if (isClerkAPIResponseError(err) && err.status === 404) return false;
      throw err;
    }
  },
  relink: async (id, oldClerkId, newClerkId) => {
    await prisma.user.updateMany({ where: { id, clerkId: oldClerkId }, data: { clerkId: newClerkId } });
    console.info(`[auth] 기존 교사 계정을 새 로그인에 연결 user=${id}`);
  },
};

/** 로그인 정보의 이메일. 다른 계정이 이미 쓰는 주소면 빈 문자열 — 저장할 때 unique 제약에 걸리지 않게 */
async function resolveEmail(clerkId: string, user: Awaited<ReturnType<typeof currentUser>>): Promise<string> {
  const address = user?.primaryEmailAddress ?? user?.emailAddresses[0];
  const email = address?.emailAddress ?? "";
  const verified = address?.verification?.status === "verified";
  return (await relinkTeacher(clerkId, email, verified, relinkDeps)) === "email-taken" ? "" : email;
}

/**
 * 현재 로그인한 교사 세션을 반환.
 * 미인증 시 에러를 던진다 — middleware가 먼저 막으므로 교사 경로에서만 호출.
 */
export async function currentTeacher(): Promise<TeacherSession> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized: 로그인이 필요합니다.");
  }

  const user = await currentUser();
  const nameParts = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const name = user?.fullName || nameParts || user?.username || "선생님";
  const email = await resolveEmail(userId, user);

  return { id: userId, name, email, role: "TEACHER" };
}

/**
 * ADMIN 전용 — DB에서 role을 확인한다.
 * Role.ADMIN이 아니면 403 에러를 던진다.
 */
export async function currentAdmin(): Promise<TeacherSession> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await currentUser();
  const clerkEmail = await resolveEmail(userId, user);

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { role: true, name: true, email: true },
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    throw new Error("Forbidden: 관리자 권한이 필요합니다.");
  }

  const nameParts = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const name = dbUser.name || user?.fullName || nameParts || user?.username || "관리자";
  const email = dbUser.email || clerkEmail;

  return { id: userId, name, email, role: "ADMIN" };
}

export const IS_MOCK_AUTH = false;
