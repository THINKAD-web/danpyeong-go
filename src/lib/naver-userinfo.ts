/**
 * 네이버 회원 프로필 응답({ resultcode, response: { id, … } })을 OIDC 표준 항목으로 바꾼다.
 * Clerk 의 커스텀 연결은 표준 항목(sub, email, name …)을 기대하기 때문이다.
 */
export type OidcUserInfo = {
  sub: string;
  email?: string;
  email_verified: false;
  name?: string;
  picture?: string;
};

export function toOidcUserInfo(body: unknown): OidcUserInfo | null {
  const b = body as { resultcode?: unknown; response?: Record<string, unknown> } | null;
  const r = b?.response;
  if (b?.resultcode !== "00" || !r || typeof r.id !== "string" || !r.id) return null;
  const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
  return {
    sub: r.id,
    email: str(r.email),
    // 네이버는 이메일 인증 여부를 알려 주지 않는다. 인증된 것으로 넘기면 남의 이메일로 기존 계정에
    // 연결될 수 있으므로 항상 false — Clerk 가 필요할 때 직접 확인한다.
    email_verified: false,
    name: str(r.name) ?? str(r.nickname),
    picture: str(r.profile_image),
  };
}
