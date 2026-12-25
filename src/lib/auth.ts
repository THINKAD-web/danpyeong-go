// ============================================================
// Clerk 실인증 — @clerk/nextjs v7
// currentTeacher()는 서버 전용(Server Component / API Route)
// 학생 /play 경로는 인증 없이 그대로 유지
// ============================================================

import "server-only";

import { cache } from "react";
import { Prisma } from "@prisma/client";
import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { isAdminAccount } from "./admin-access";
import { hasCurrentConsent } from "./consent";
import { prisma } from "./prisma";
import { relinkTeacher, type RelinkDeps } from "./relink-teacher";

export type TeacherSession = {
  id: string;       // Clerk userId (= User.clerkId in DB)
  name: string;
  email: string;
  role: "TEACHER" | "ADMIN";
  /** 지금 약관·개인정보 처리방침에 동의했는지 */
  consented: boolean;
};

/** 로그인하지 않았거나 권한이 없음 — DB 장애 같은 다른 오류와 구분한다 */
export class AccessError extends Error {}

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
    throw new AccessError("Unauthorized: 로그인이 필요합니다.");
  }

  const user = await currentUser();
  const nameParts = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const name = user?.fullName || nameParts || user?.username || "선생님";
  const email = await resolveEmail(userId, user);

  return { id: userId, name, email, role: "TEACHER", consented: hasCurrentConsent(user?.unsafeMetadata) };
}

/** 교사를 DB 에 등록하고(이미 있으면 그대로) 그 행을 돌려준다 */
export async function saveTeacher(teacher: TeacherSession) {
  const where = { clerkId: teacher.id };
  const found = await prisma.user.findUnique({ where });
  if (found) return found;
  try {
    // 간편 로그인은 이메일이 없을 수 있다 — 빈 문자열은 unique 제약에 걸리므로 null
    return await prisma.user.create({ data: { ...where, email: teacher.email || null, name: teacher.name } });
  } catch (e) {
    // 두 화면이 동시에 등록한 경우 — 먼저 만들어진 행을 쓴다
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    return prisma.user.findUniqueOrThrow({ where });
  }
}

/** 로그인 서비스(Clerk)에 가입한 전체 인원. 확인하지 못하면 null */
export async function countSignups(): Promise<number | null> {
  try {
    return await (await clerkClient()).users.getCount();
  } catch (e) {
    console.error("[auth] 가입자 수 조회 실패", e instanceof Error ? e.message : e);
    return null;
  }
}

/** 관리자면 세션, 아니면 null. 한 요청 안에서는 한 번만 확인한다 */
export const getAdmin = cache(async (): Promise<TeacherSession | null> => {
  try {
    return await currentAdmin();
  } catch (e) {
    if (e instanceof AccessError) return null;
    throw e;
  }
});

/**
 * ADMIN 전용 — DB 역할 또는 환경변수 ADMIN_EMAILS 로 확인한다 (admin-access.ts).
 * 관리자가 아니면 AccessError 를 던진다.
 */
export async function currentAdmin(): Promise<TeacherSession> {
  const { userId } = await auth();
  if (!userId) throw new AccessError("Unauthorized");

  const user = await currentUser();
  const clerkEmail = await resolveEmail(userId, user);

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { role: true, name: true, email: true },
  });

  const primary = user?.primaryEmailAddress;
  if (!isAdminAccount({ role: dbUser?.role, email: primary?.emailAddress, emailVerified: primary?.verification?.status === "verified" })) {
    throw new AccessError("Forbidden: 관리자 권한이 필요합니다.");
  }

  const nameParts = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const name = dbUser?.name || user?.fullName || nameParts || user?.username || "관리자";
  const email = dbUser?.email || clerkEmail;

  return { id: userId, name, email, role: "ADMIN", consented: hasCurrentConsent(user?.unsafeMetadata) };
}

export const IS_MOCK_AUTH = false;
