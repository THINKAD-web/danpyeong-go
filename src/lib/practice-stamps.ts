// 단원 도장판 계산 — 이 기기의 공부 기록만 쓴다 (서버 요청·새 저장 없음)
export const STAMP_CLEAR = 80;

export type Stamp = "none" | "try" | "clear" | "perfect";
export const STAMPS: Record<Stamp, { label: string; emoji: string | null }> = {
  none: { label: "아직", emoji: null },
  try: { label: "도전", emoji: "🌱" },
  clear: { label: "정복", emoji: "⭐" },
  perfect: { label: "만점", emoji: "🏆" },
};

/** 최고 점수로만 정하므로 나중에 점수가 내려가도 도장은 내려가지 않는다 */
export function stampOf(best: number | undefined): Stamp {
  if (best === undefined) return "none";
  return best === 100 ? "perfect" : best >= STAMP_CLEAR ? "clear" : "try";
}

/** 기기 현지 날짜 */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** 오늘(오늘 아직 안 했으면 어제)부터 거꾸로 이어서 공부한 날 수 */
export function streakDays(studiedAt: string[], now: Date = new Date()): number {
  const days = new Set(studiedAt.map((at) => dayKey(new Date(at))));
  const back = (n: number) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const start = days.has(back(0)) ? 0 : 1;
  let n = 0;
  while (days.has(back(start + n))) n++;
  return n;
}
