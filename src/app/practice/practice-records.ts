// 공개 문제 풀이 기록 — 브라우저 localStorage 에만 저장 (서버·DB 미사용, 이름 등 개인정보 없음)
import { DAILY_KEY } from "@/lib/daily-records";
import { REVIEW_KEY } from "@/lib/review-records";

export type PracticeRecord = { best: number; last: number; tries: number; at: string };
/** 한 번 푼 기록 (최근 기록·공부한 날 표시용). r = 틀린 문제만 다시 푼 회차 */
export type PracticeHistoryEntry = { k: string; s: number; c: number; n: number; at: string; r?: true };

const KEY = "dpg-practice-records-v1";
const HISTORY_KEY = "dpg-practice-history-v1";
const WRONG_KEY = "dpg-practice-wrong-v1";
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

/** 단원별로 아직 못 맞힌 문항 id */
export function readPracticeWrong(): Record<string, string[]> {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(WRONG_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(Object.entries(parsed).filter((e): e is [string, string[]] => Array.isArray(e[1])));
  } catch {
    return {};
  }
}

/** 이번에 틀린 문항은 더하고 맞힌 문항은 뺀다. 이번에 안 나온 예전 오답은 남겨 둔다 */
export function savePracticeWrong(unitKey: string, right: string[], wrong: string[]): void {
  try {
    const all = readPracticeWrong();
    const left = new Set([...(all[unitKey] ?? []), ...wrong]);
    right.forEach((id) => left.delete(id));
    if (left.size) all[unitKey] = [...left];
    else delete all[unitKey];
    window.localStorage.setItem(WRONG_KEY, JSON.stringify(all));
  } catch {
    // 저장할 수 없으면 결과 화면의 다시 풀기만 쓸 수 있다
  }
}

/**
 * retry = 틀린 문제만 다시 푼 회차. 틀린 문제 몇 개만 풀어 단원 100점이 되지 않도록
 * 점수(best·last)는 그대로 두고 푼 횟수와 공부한 날만 남긴다.
 */
export function savePracticeRecord(unitKey: string, score: number, correct?: number, count?: number, retry = false): void {
  try {
    const now = new Date().toISOString();
    const all = readPracticeRecords();
    const prev = all[unitKey];
    if (!retry) {
      all[unitKey] = { best: Math.max(prev?.best ?? 0, score), last: score, tries: (prev?.tries ?? 0) + 1, at: now };
    } else if (prev) {
      all[unitKey] = { ...prev, tries: prev.tries + 1, at: now };
    }
    window.localStorage.setItem(KEY, JSON.stringify(all));

    const history = readPracticeHistory();
    history.push({ k: unitKey, s: score, c: correct ?? 0, n: count ?? 0, at: now, ...(retry && { r: true as const }) });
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
    window.localStorage.removeItem(WRONG_KEY);
    window.localStorage.removeItem(DAILY_KEY);
    window.localStorage.removeItem(REVIEW_KEY);
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다
  }
}
