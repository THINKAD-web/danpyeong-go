export function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    // 대분수 "1 2/3"·"1과 2/3"·"1와2/3" → "1과2/3" — 공백을 지우면 가분수 "12/3" 과 섞이므로 먼저 표준화
    .replace(/(\d)\s*(?:과|와|\s)\s*(\d+\s*\/\s*\d+)/g, "$1과$2")
    .replace(/\s+/g, "")
    .replace(/,/g, "")
    // 영어 단답: 휴대폰 키보드의 둥근 따옴표(’) → ', 앞뒤 따옴표와 끝 문장부호(. ! ?) 무시
    .replace(/[‘’`]/g, "'")
    .replace(/^["“”']+|["“”']+$/g, "")
    .replace(/[.!?。]+$/, "");
}

export function gradeShortAnswer(input: string, keywords: string[]): boolean {
  if (!keywords.length) return false;
  const norm = normalizeAnswer(input);
  return keywords.some((k) => normalizeAnswer(k) === norm);
}

/** 채점에 필요한 문항 정보 (정답 데이터 포함 — 서버에서만 사용) */
export type GradableQuestion = {
  type: "MULTIPLE_CHOICE" | "SHORT_ANSWER";
  answerKeywords: string[];
  choices: { id: string; isCorrect: boolean }[];
};

/** 답안 1건 채점. 제출 채점과 오답 다시 풀기가 같은 규칙을 쓰도록 한 곳에 둔다 */
export function gradeAnswer(
  q: GradableQuestion,
  ans: { selectedChoiceId?: string; textAnswer?: string }
): boolean {
  if (q.type === "MULTIPLE_CHOICE") {
    if (!ans.selectedChoiceId) return false;
    return q.choices.find((c) => c.id === ans.selectedChoiceId)?.isCorrect ?? false;
  }
  if (!ans.textAnswer) return false;
  return gradeShortAnswer(ans.textAnswer, q.answerKeywords);
}
