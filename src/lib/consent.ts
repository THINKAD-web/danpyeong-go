// 교사 회원 약관·개인정보 동의 버전 = 각 문서의 시행일.
// 문서를 바꾸면 날짜를 올린다 → 교사 화면에서 다시 동의를 받는다(ConsentGate).
export const TERMS_VERSION = "2026-12-30";
export const PRIVACY_VERSION = "2026-12-30";

export type ConsentRecord = { terms: string; privacy: string; agreedAt: string };

export function hasCurrentConsent(meta: unknown): boolean {
  const c = (meta as { consent?: Partial<ConsentRecord> } | null)?.consent;
  return c?.terms === TERMS_VERSION && c?.privacy === PRIVACY_VERSION;
}
