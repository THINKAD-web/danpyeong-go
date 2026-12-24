/**
 * Clerk 환경을 개발용에서 정식으로 바꾸면 같은 선생님도 새 회원 번호(clerkId)를 받는다.
 * 예전 평가를 잃지 않도록, 인증된 이메일이 같은 기존 계정을 새 번호에 이어 준다.
 *
 * 남의 계정을 가져가는 일을 막는 조건:
 * - 새 로그인의 이메일을 Clerk 가 인증한 경우에만
 * - 기존 번호가 지금 Clerk 환경에 없을 때만 (있으면 지금도 쓰는 다른 사람의 계정이다)
 */
export type RelinkDeps = {
  findByClerkId: (clerkId: string) => Promise<{ id: string } | null>;
  findByEmail: (email: string) => Promise<{ id: string; clerkId: string } | null>;
  /** 확인하지 못하면 예외를 던져야 한다 — 모르는 상태에서 이어 주지 않는다 */
  existsInClerk: (clerkId: string) => Promise<boolean>;
  /** 그 사이 바뀌지 않았을 때만 갱신 */
  relink: (id: string, oldClerkId: string, newClerkId: string) => Promise<void>;
};

export type RelinkResult = "known" | "new" | "relinked" | "email-taken";

export async function relinkTeacher(
  clerkId: string,
  email: string,
  emailVerified: boolean,
  deps: RelinkDeps
): Promise<RelinkResult> {
  if (await deps.findByClerkId(clerkId)) return "known";
  if (!email) return "new";
  const old = await deps.findByEmail(email);
  if (!old) return "new";
  if (old.clerkId === clerkId) return "known";
  if (!emailVerified || (await deps.existsInClerk(old.clerkId))) return "email-taken";
  await deps.relink(old.id, old.clerkId, clerkId);
  return "relinked";
}
