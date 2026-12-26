// 문제 신고 이유 — 어린이가 개인정보를 적지 않도록 글 입력 없이 고르기만 한다
export const REPORT_REASONS = {
  answer: "정답이 이상해요",
  typo: "글자가 틀렸어요",
  unclear: "문제가 헷갈려요",
  explain: "해설이 이상해요",
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;
export const REASON_KEYS = Object.keys(REPORT_REASONS) as [ReportReason, ...ReportReason[]];
