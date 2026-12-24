import { parseDraft } from "../src/lib/exam-draft";

const now = 1_800_000_000_000;
const ok = { savedAt: now - 1000, answers: { a: "1", b: "답" }, current: 1, order: ["b", "a", "c"], endsAt: now + 5000 };
const ids = ["a", "b", "c"];
const p = (v: unknown, q = ids) => parseDraft(typeof v === "string" ? v : JSON.stringify(v), q, now);
const checks: [string, boolean][] = [
  ["정상 복원", JSON.stringify(p(ok)) === JSON.stringify(ok)],
  ["저장 없음", parseDraft(null, ids, now) === null],
  ["깨진 값", p("{oops") === null && p("null") === null && p("3") === null],
  ["하루 지난 답안", p({ ...ok, savedAt: now - 25 * 3600_000 }) === null],
  ["문항 구성이 바뀜", p(ok, ["a", "b", "d"]) === null && p(ok, ["a", "b"]) === null],
  ["순서 중복", p({ ...ok, order: ["a", "a", "b"] }) === null],
  ["범위 밖 위치 보정", p({ ...ok, current: 99 })?.current === 2 && p({ ...ok, current: -1 })?.current === 0],
  ["모르는 문항·잘못된 답 제거", JSON.stringify(p({ ...ok, answers: { a: "1", z: "9", b: 3 } })?.answers) === '{"a":"1"}'],
];
for (const [name, pass] of checks) console.log(pass ? "PASS" : "FAIL", name);
if (checks.some(([, pass]) => !pass)) process.exit(1);
