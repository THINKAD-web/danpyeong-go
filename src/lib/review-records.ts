// 지난 학년 총정리 기록 — 이 기기에만 저장한다 (서버·DB 미사용, 이름 등 개인정보 없음)
export const REVIEW_KEY = "dpg-review-v1";
export const REVIEW_GRADES = [3, 4, 5, 6] as const;
export const REVIEW_ROUNDS = 3;
export const REVIEW_SIZE = 20;

export type ReviewDone = { best: number; n: number; at: string };
/** picks = 풀다가 나간 회차에서 지금까지 고른 답 */
export type ReviewData = { grade: number | null; done: Record<string, ReviewDone>; picks: Record<string, string[]> };

/** key 는 math/3 처럼 과목과 학년, round 는 1부터 */
export const reviewId = (key: string, round: number) => `${key}/${round}`;
/** 총정리가 끝나고 올라가는 학년 */
export const nextGrade = (grade: number) => (grade === 6 ? "중학교 1학년" : `${grade + 1}학년`);

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function readReview(): ReviewData {
  try {
    const v = JSON.parse(window.localStorage.getItem(REVIEW_KEY) ?? "null");
    const done = isObject(v?.done) ? Object.entries(v.done).filter((e): e is [string, ReviewDone] => isObject(e[1]) && typeof e[1].best === "number" && typeof e[1].n === "number" && typeof e[1].at === "string") : [];
    const picks = isObject(v?.picks) ? Object.entries(v.picks).filter((e): e is [string, string[]] => Array.isArray(e[1]) && e[1].every((x) => typeof x === "string")) : [];
    return { grade: typeof v?.grade === "number" ? v.grade : null, done: Object.fromEntries(done), picks: Object.fromEntries(picks) };
  } catch {
    return { grade: null, done: {}, picks: {} };
  }
}

function write(data: ReviewData): ReviewData {
  try {
    window.localStorage.setItem(REVIEW_KEY, JSON.stringify(data));
  } catch {
    // 저장할 수 없어도 문제는 풀 수 있다
  }
  return data;
}

export const saveReviewGrade = (grade: number) => write({ ...readReview(), grade });

export function saveReviewPicks(id: string, picked: string[]): ReviewData {
  const data = readReview();
  return write({ ...data, picks: { ...data.picks, [id]: picked } });
}

/** 가장 많이 맞힌 개수를 남기고, 풀던 답은 지운다 */
export function saveReviewDone(id: string, c: number, n: number): ReviewData {
  const { grade, done, picks } = readReview();
  const { [id]: _finished, ...rest } = picks;
  return write({ grade, done: { ...done, [id]: { best: Math.max(done[id]?.best ?? 0, c), n, at: new Date().toISOString() } }, picks: rest });
}

/** 저장해 둔 답이 지금 문제와 맞을 때만 이어서 푼다 (문제가 바뀌었으면 처음부터) */
export function resumable(items: { choices: string[] }[], picked: string[] | undefined): string[] {
  return picked && picked.length < items.length && picked.every((p, i) => items[i].choices.includes(p)) ? picked : [];
}
