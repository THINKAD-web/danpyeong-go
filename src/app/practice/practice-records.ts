// 공개 문제 풀이 기록 — 브라우저 localStorage 에만 저장 (서버·DB 미사용, 이름 등 개인정보 없음)
export type PracticeRecord = { best: number; last: number; tries: number; at: string };
/** 한 번 푼 기록 (최근 기록·공부한 날 표시용) */
export type PracticeHistoryEntry = { k: string; s: number; c: number; n: number; at: string };

const KEY = "dpg-practice-records-v1";
const HISTORY_KEY = "dpg-practice-history-v1";
const HISTORY_MAX = 200;

export function readPracticeRecords(): Record<string, PracticeRecord> {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function readPracticeHistory(): PracticeHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((e) => e && typeof e.k === "string" && typeof e.at === "string") : [];
  } catch {
    return [];
  }
}

export function savePracticeRecord(unitKey: string, score: number, correct?: number, count?: number): void {
  try {
    const now = new Date().toISOString();
    const all = readPracticeRecords();
    const prev = all[unitKey];
    all[unitKey] = {
      best: Math.max(prev?.best ?? 0, score),
      last: score,
      tries: (prev?.tries ?? 0) + 1,
      at: now,
    };
    window.localStorage.setItem(KEY, JSON.stringify(all));

    const history = readPracticeHistory();
    history.push({ k: unitKey, s: score, c: correct ?? 0, n: count ?? 0, at: now });
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-HISTORY_MAX)));
  } catch {
    // 사생활 보호 모드 등으로 저장할 수 없으면 기록 없이 계속 진행
  }
}

/** 이 기기에 남은 공개 문제 기록을 모두 지운다 */
export function clearPracticeRecords(): void {
  try {
    window.localStorage.removeItem(KEY);
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다
  }
}
