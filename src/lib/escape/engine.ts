import type { EscapeGame, EscapePools, EscapeQuestion, EscapeRoom, EscapeSubject, FinalRule } from "./types";

/** 씨앗값(seed) 하나로 한 판 전체가 정해진다 — 새로고침해도 같은 판을 이어 할 수 있다 */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 처음부터 풀려 있지 않게 섞는다 */
function shuffleDifferent(list: readonly string[], rng: () => number): string[] {
  let out = shuffle(list, rng);
  for (let i = 0; i < 20 && out.join("\n") === list.join("\n"); i++) out = shuffle(list, rng);
  return out;
}

export const LOCK_SHAPES = ["⭐", "🌙", "❤️", "🍀"] as const;

export type RunQuestion = EscapeQuestion & { choices: string[] };
export type RunRoom = { room: EscapeRoom; clue: number } & (
  | { kind: "lock"; questions: RunQuestion[]; digits: number[]; /** 자물쇠에 그려진 모양 순서 (LOCK_SHAPES 번호) */ order: number[]; code: string }
  | { kind: "word"; questions: RunQuestion[]; letters: string[]; tiles: string[] }
  | { kind: "doors"; questions: RunQuestion[] }
  | { kind: "order"; prompt: string; solution: string[]; items: string[] }
  | { kind: "match"; pairs: [string, string][]; right: string[] }
);
export type EscapeRun = { rooms: RunRoom[]; /** 마지막 문에 그려진 방 순서 */ finalOrder: number[]; finalCode: string };

export function applyRule(rule: FinalRule, digits: number[]): string {
  if (rule === "reverse") return [...digits].reverse().join("");
  if (rule === "plus1") return digits.map((d) => d + 1).join("");
  if (rule === "from10") return digits.map((d) => 10 - d).join("");
  return digits.join("");
}

export function buildRun(game: EscapeGame, pools: EscapePools, seed: number): EscapeRun {
  const rng = makeRng(seed);
  const decks: Partial<Record<EscapeSubject, EscapeQuestion[]>> = {};
  const draw = (subject: EscapeSubject, n: number, choiceCount: number): RunQuestion[] => {
    decks[subject] ??= shuffle(pools[subject] ?? [], rng);
    const got = decks[subject]!.splice(0, n);
    if (got.length < n) throw new Error(`문제 부족: ${game.id} ${subject}`);
    return got.map((q) => ({ ...q, choices: shuffle([q.answer, ...shuffle(q.distractors, rng).slice(0, choiceCount - 1)], rng) }));
  };

  const rooms = game.rooms.map((room): RunRoom => {
    const base = { room, clue: 1 + Math.floor(rng() * 8) };
    switch (room.kind) {
      case "lock": {
        const digits = LOCK_SHAPES.map(() => Math.floor(rng() * 10));
        const order = shuffle([0, 1, 2, 3], rng);
        return { ...base, kind: "lock", questions: draw(room.subject, 4, 4), digits, order, code: order.map((i) => digits[i]).join("") };
      }
      case "word": {
        const letters = [...room.word];
        return { ...base, kind: "word", questions: draw(room.subject, letters.length, 4), letters, tiles: shuffleDifferent(letters, rng) };
      }
      case "doors":
        return { ...base, kind: "doors", questions: draw(room.subject, 4, 3) };
      case "order": {
        const { prompt, items: solution } = room.sets[Math.floor(rng() * room.sets.length)];
        return { ...base, kind: "order", prompt, solution, items: shuffleDifferent(solution, rng) };
      }
      case "match": {
        const pairs = shuffle(room.pairs, rng).slice(0, 5);
        return { ...base, kind: "match", pairs, right: shuffleDifferent(pairs.map((p) => p[1]), rng) };
      }
    }
  });
  const finalOrder = shuffle([0, 1, 2, 3], rng);
  return { rooms, finalOrder, finalCode: applyRule(game.final.rule, finalOrder.map((i) => rooms[i].clue)) };
}

/** 도움(힌트 + 오답) 횟수로 별점 — 틀려도 탈출은 할 수 있다 */
export function starsFor(helps: number): 1 | 2 | 3 {
  return helps <= 3 ? 3 : helps <= 8 ? 2 : 1;
}
export const STAR_TITLES = { 3: "전설의 탈출왕", 2: "번개 탐험가", 1: "끈기의 도전자" } as const;

export function formatTime(sec: number): string {
  return `${Math.floor(sec / 60)}분 ${String(sec % 60).padStart(2, "0")}초`;
}
