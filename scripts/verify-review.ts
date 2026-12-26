/** 지난 학년 총정리 검증: npm run verify:review */
import { existsSync } from "fs";
import { clearPracticeRecords } from "../src/app/practice/practice-records";
import { SUBJECT_NAMES } from "../src/lib/curriculum";
import { DAILY_GRADES, dailySet } from "../src/lib/daily";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { findPracticeItem, PRACTICE_UNITS, SUBJECT_SLUG } from "../src/lib/practice-bank";
import { reviewRounds, template } from "../src/lib/review";
import { readReview, resumable, REVIEW_GRADES, REVIEW_KEY, REVIEW_ROUNDS, REVIEW_SIZE, reviewId, saveReviewDone, saveReviewGrade, saveReviewPicks } from "../src/lib/review-records";

const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
};
let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}

for (const s of SUBJECT_NAMES)
  for (const g of REVIEW_GRADES) {
    const rounds = reviewRounds(s, g);
    const all = rounds.flat();
    const keys = PRACTICE_UNITS[s][g].map((u) => `${SUBJECT_SLUG[s]}/${g}/${u.term}-${u.order}`);
    const n = `${g}학년 ${s}`;
    check(`${n}: ${REVIEW_ROUNDS}회, 회마다 ${REVIEW_SIZE}문제`, rounds.length === REVIEW_ROUNDS && rounds.every((r) => r.length === REVIEW_SIZE));
    check(`${n}: 회마다 1·2학기 모든 단원이 1~2문제`, rounds.every((r) => keys.every((k) => [1, 2].includes(r.filter((q) => q.unitKey === k).length)) && r.every((q) => keys.includes(q.unitKey))));
    check(`${n}: 3회를 다 풀면 단원마다 5문제`, keys.every((k) => all.filter((q) => q.unitKey === k).length === 5));
    check(`${n}: 같은 문제가 두 번 나오지 않음`, new Set(all.map((q) => q.id)).size === all.length);
    check(`${n}: 한 회에 숫자만 다른 문제가 없음`, rounds.every((r) => new Set(r.map((q) => template(q.stem))).size === r.length));
    check(`${n}: 난이도 쉬움 6·보통 8·어려움 6`, rounds.every((r) => ["E", "M", "H"].map((l) => r.filter((q) => q.level === l).length).join() === "6,8,6"));
    check(`${n}: 보기 4개에 정답 하나, 원래 단원의 문항`, all.every((q) => new Set(q.choices).size === 4 && q.choices.includes(q.answer) && findPracticeItem(q.id)?.unitKey === q.unitKey));
    check(`${n}: 정답 자리가 한곳에 몰리지 않음`, [0, 1, 2, 3].every((i) => all.filter((q) => q.choices[i] === q.answer).length >= 6), [0, 1, 2, 3].map((i) => all.filter((q) => q.choices[i] === q.answer).length));
    check(`${n}: 언제나 같은 문제`, JSON.stringify(rounds) === JSON.stringify(reviewRounds(s, g)));
  }

const id = reviewId("math/3", 1);
const items = reviewRounds("수학", 3)[0];
const picks = items.slice(0, 7).map((q) => q.choices[0]);
saveReviewGrade(3);
saveReviewPicks(id, picks);
check("풀다 나간 답이 남아 이어서 풀 수 있음", resumable(items, readReview().picks[id]).length === 7 && readReview().grade === 3);
check("문제가 바뀌었으면 처음부터", resumable(items, ["없는 보기"]).length === 0 && resumable(items, items.map((q) => q.answer)).length === 0 && resumable(items, undefined).length === 0);
saveReviewDone(id, 15, 20);
check("끝나면 풀던 답은 지워짐", readReview().picks[id] === undefined && readReview().done[id].best === 15 && readReview().grade === 3);
saveReviewDone(id, 9, 20);
check("점수가 내려가도 최고 기록 유지", readReview().done[id].best === 15);
clearPracticeRecords();
check("기록 지우기를 누르면 함께 지워짐", !store.has(REVIEW_KEY));
store.set(REVIEW_KEY, '{"grade":"x","done":{"a":1,"b":{"best":3}},"picks":{"c":[1],"d":"x"}}');
check("깨진 기록이 있어도 화면이 멈추지 않음", JSON.stringify(readReview()) === '{"grade":null,"done":{},"picks":{}}');
check("그림 파일", ["🎒", "🧩", "📖", "🔤", "⭐", "🏆"].every((e) => existsSync(`public${emoji3dSrc(e)}`)));

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10));
const leak = new Set(DAILY_GRADES.flatMap((g) => days.flatMap((d) => dailySet(g, d).filter((q) => q.label.startsWith("영어") && /[a-z]/i.test(q.label)).map((q) => q.label))));
check("오늘의 5문제: 영어 단원 이름에 답이 될 영어 표현이 없음", leak.size === 0, [...leak]);

console.log(failed ? `\n실패 ${failed}` : "\n모두 통과");
process.exit(failed ? 1 : 0);
