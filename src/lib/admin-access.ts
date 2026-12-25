/** 관리자 판정 규칙 — DB 역할이 ADMIN 이거나, 인증된 이메일이 환경변수 ADMIN_EMAILS 에 있으면 관리자 */
export function parseAdminEmails(raw: string | undefined = process.env.ADMIN_EMAILS): string[] {
  return (raw ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export function isFixedAdmin(email: string | null | undefined, raw?: string): boolean {
  return !!email && parseAdminEmails(raw).includes(email.trim().toLowerCase());
}

export function isAdminAccount(a: { role?: string | null; email?: string | null; emailVerified: boolean }, raw?: string): boolean {
  return a.role === "ADMIN" || (a.emailVerified && isFixedAdmin(a.email, raw));
}
