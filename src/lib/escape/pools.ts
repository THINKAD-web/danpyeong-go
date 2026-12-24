import { getPracticeIndex, getUnitItems } from "@/lib/practice-bank";
import type { EscapeGame, EscapePools, EscapeQuestion } from "./types";

const MAX_POOL = 40;

/** 이 편에 쓸 문제를 공개 문제에서 고른다 — 폰에서 한눈에 보이는 짧은 문제, 어려움 단계 제외 */
export function poolsFor(game: EscapeGame): EscapePools {
  const index = getPracticeIndex();
  const pools: EscapePools = {};
  for (const room of game.rooms) {
    if (!("subject" in room) || pools[room.subject]) continue;
    const all: EscapeQuestion[] = (index[room.subject][game.grade] ?? [])
      .flatMap((u) => getUnitItems(room.subject, game.grade, u.term, u.order))
      .filter((q) => q.level !== "H" && q.stem.length <= 90 && q.distractors.length === 3 && [q.answer, ...q.distractors].every((c) => c.length <= 16))
      // "맞춤법이 바른 문장은?"처럼 지시문이 같은 문제는 한 번만
      .filter((q, i, list) => list.findIndex((o) => o.stem === q.stem) === i)
      .map(({ stem, answer, distractors, explanation }) => ({ stem, answer, distractors, explanation }));
    // 한 단원에 몰리지 않게 전체에서 고르게 뽑는다
    const step = Math.max(1, all.length / MAX_POOL);
    pools[room.subject] = Array.from({ length: Math.min(MAX_POOL, all.length) }, (_, i) => all[Math.floor(i * step)]);
  }
  return pools;
}
