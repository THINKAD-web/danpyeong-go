// 방탈출 기록 — 이 기기에만 저장 (이름 등 개인정보 없음)
import type { MissedQuestion } from "./types";

export type EscapeRecord = { stars: number; sec: number; count: number };
export type EscapeProgress = { seed: number; room: number; helps: number; sec: number; missed: MissedQuestion[]; at: number };

const RECORDS = "dpg-escape-records-v1";
const PROGRESS = "dpg-escape-progress-v1:";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function write(key: string, value: unknown): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장소를 못 써도 게임은 그대로 진행한다
  }
}

export function readEscapeRecords(): Record<string, EscapeRecord> {
  const raw = read(RECORDS);
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, EscapeRecord>).filter(([, r]) => r && isNum(r.stars) && isNum(r.sec) && isNum(r.count))
  );
}

/** 별이 많은 기록, 별이 같으면 빠른 기록을 남긴다 */
export function saveEscapeRecord(id: string, stars: number, sec: number): void {
  const all = readEscapeRecords();
  const prev = all[id];
  const better = !prev || stars > prev.stars || (stars === prev.stars && sec < prev.sec);
  all[id] = { ...(better ? { stars, sec } : { stars: prev.stars, sec: prev.sec }), count: (prev?.count ?? 0) + 1 };
  write(RECORDS, all);
}

export function readProgress(id: string): EscapeProgress | null {
  const p = read(PROGRESS + id) as EscapeProgress | null;
  if (!p || ![p.seed, p.room, p.helps, p.sec, p.at].every(isNum)) return null;
  // 하루가 지난 판이나 아직 첫 방인 판은 새로 시작한다
  if (p.room < 1 || p.room > 4 || Date.now() - p.at >= 24 * 60 * 60 * 1000) return null;
  // 예전에 저장한 판에는 틀린 문제 목록이 없다
  const missed = Array.isArray(p.missed) ? p.missed.filter((m) => m && [m.stem, m.picked, m.answer, m.explanation].every((v) => typeof v === "string")) : [];
  return { ...p, missed };
}
export function writeProgress(id: string, p: Omit<EscapeProgress, "at"> | null): void {
  write(PROGRESS + id, p && { ...p, at: Date.now() });
}

/** 시작·성공 횟수만 서버에 알린다 (누가 했는지는 보내지 않음). 실패해도 게임에는 영향이 없다 */
export function countEscape(id: string, event: "start" | "clear"): void {
  if (navigator.webdriver) return; // 자동 시험은 세지 않는다
  void fetch("/api/escape/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, event }),
    keepalive: true,
  }).catch(() => {});
}
