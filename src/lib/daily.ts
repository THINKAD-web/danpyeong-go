// 오늘의 5문제 — 학년과 날짜로 정해져서 같은 날 같은 학년은 모두 같은 문제를 푼다. 서버에서만 쓴다(문항 전체를 읽음).
import type { SubjectName } from "./curriculum";
import { makeRng, shuffle } from "./escape/engine";
import { getUnitItems, PRACTICE_UNITS, SUBJECT_SLUG } from "./practice-bank";
import type { PracticeItem } from "./practice-types";

export const DAILY_GRADES = [3, 4, 5, 6] as const;
export type DailyItem = PracticeItem & { unitKey: string; label: string; choices: string[] };

const MIX: Record<number, [SubjectName, number][]> = {
  3: [["수학", 2], ["국어", 2], ["영어", 1]],
  4: [["수학", 2], ["국어", 2], ["영어", 1]],
  5: [["수학", 2], ["국어", 2], ["영어", 1]],
  6: [["수학", 2], ["국어", 2], ["영어", 1]],
};
const LEVEL_ORDER = { E: 0, M: 1, H: 2 };
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619), 2166136261) >>> 0;

/** day = 한국 시간 YYYY-MM-DD */
export function dailySet(grade: number, day: string): DailyItem[] {
  const month = Number(day.slice(5, 7));
  const firstTermOnly = month >= 3 && month <= 8; // 1학기에는 아직 안 배운 2학기 문제를 빼고, 2학기·겨울방학에는 한 해를 모두 복습한다
  const dayNo = Date.parse(`${day}T00:00:00Z`) / 86_400_000;
  return MIX[grade]
    .flatMap(([subject, n]) => {
      const pool = PRACTICE_UNITS[subject][grade]
        .filter((u) => !firstTermOnly || u.term === 1)
        .flatMap((u) =>
          getUnitItems(subject, grade, u.term, u.order).map((item) => ({
            ...item,
            unitKey: `${SUBJECT_SLUG[subject]}/${grade}/${u.term}-${u.order}`,
            label: `${subject} · ${u.name.replace(/ \([^)]*\)$/, "")}`, // 영어 단원 이름의 괄호 속 표현이 정답일 때가 있어 뺀다
          }))
        );
      // 순서를 한 번 섞어 두고 날마다 n개씩 이어서 꺼낸다 → 다 돌기 전에는 겹치지 않는다
      const deck = shuffle(pool, makeRng(hash(`${subject}-${grade}`)));
      return Array.from({ length: n }, (_, i) => deck[(dayNo * n + i) % deck.length]);
    })
    .map((q) => ({ ...q, choices: shuffle([q.answer, ...q.distractors], makeRng(hash(`${day}-${q.id}`))) }))
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}
