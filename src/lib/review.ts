// 지난 학년 총정리 — 한 학년의 모든 단원을 고르게 섞은 20문제를 3회까지. 회차마다 문제가 정해져 있어 모두 같은 문제를 푼다.
// 서버에서만 쓴다(문항 전체를 읽음).
import type { SubjectName } from "./curriculum";
import { makeRng, shuffle } from "./escape/engine";
import { getUnitItems, PRACTICE_UNITS, SUBJECT_SLUG } from "./practice-bank";
import type { Level, PracticeItem } from "./practice-types";
import { REVIEW_ROUNDS, REVIEW_SIZE } from "./review-records";

export type ReviewItem = PracticeItem & { unitKey: string; label: string; choices: string[] };

const LEVELS: Record<Level, number> = { E: 6, M: 8, H: 6 }; // 합은 REVIEW_SIZE
const ORDER: Level[] = ["E", "M", "H"];
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619), 2166136261) >>> 0;
/** 숫자만 다른 문제를 같은 문제로 본다 */
export const template = (stem: string) => stem.replace(/[\d./]+/g, "#").replace(/\s+/g, " ").trim();

/** 1~3회 문제. 한 회에 모든 단원이 나오고, 남는 자리는 회차마다 다른 단원에 돌아가 3회를 다 풀면 단원마다 문제 수가 같다. */
export function reviewRounds(subject: SubjectName, grade: number): ReviewItem[][] {
  const seed = `review-${subject}-${grade}`;
  const units = PRACTICE_UNITS[subject][grade]
    .map((u) => ({
      key: `${SUBJECT_SLUG[subject]}/${grade}/${u.term}-${u.order}`,
      label: `${u.term}학기 ${u.order}. ${u.name}`,
      deck: shuffle(getUnitItems(subject, grade, u.term, u.order), makeRng(hash(`${seed}-${u.term}-${u.order}`))),
    }))
    .filter((u) => u.deck.length > 0);
  const turns = shuffle(units, makeRng(hash(seed)));
  const used = new Set<string>();

  return Array.from({ length: REVIEW_ROUNDS }, (_, r) => {
    const extra = REVIEW_SIZE - units.length;
    const slots = [...units, ...Array.from({ length: extra }, (_, i) => turns[(r * extra + i) % turns.length])];
    const left = { ...LEVELS };
    const seen = new Set<string>();
    const picked = shuffle(slots, makeRng(hash(`${seed}-${r}`))).map((u) => {
      const fresh = u.deck.filter((q) => !used.has(q.id) && !seen.has(template(q.stem)));
      // 가장 많이 모자란 난이도부터 채운다
      const levels = [...ORDER].sort((a, b) => left[b] - left[a]);
      const q = levels.map((l) => fresh.find((x) => x.level === l)).find(Boolean) ?? u.deck[0];
      used.add(q.id);
      seen.add(template(q.stem));
      left[q.level]--;
      return { ...q, unitKey: u.key, label: u.label, choices: shuffle([q.answer, ...q.distractors], makeRng(hash(`${seed}-${r}-${q.id}`))) };
    });
    return picked.sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level));
  });
}
