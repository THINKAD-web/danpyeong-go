/** 공부 기록·도장판 검증: npm run verify:practice-records — 오답 다시 풀기가 단원 점수를 올리지 않는지, 도장·연속일 계산이 맞는지 */
import {
  clearPracticeRecords,
  readPracticeHistory,
  readPracticeRecords,
  readPracticeWrong,
  savePracticeRecord,
  savePracticeWrong,
} from "../src/app/practice/practice-records";
import { stampOf, streakDays } from "../src/lib/practice-stamps";

const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
};
let failed = 0;
function check(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : { got, want });
}
const K = "math/3/1-2";
savePracticeRecord(K, 10, 1, 10);
savePracticeWrong(K, ["a"], ["b", "c", "d"]);
savePracticeRecord(K, 100, 9, 9, true);
savePracticeWrong(K, ["b", "c"], ["d"]);
const r = readPracticeRecords()[K];
check("오답 다시 풀기는 최고·지난 점수를 바꾸지 않음", [r.best, r.last, r.tries], [10, 10, 2]);
check("다시 풀기 표시와 공부한 날은 남음", readPracticeHistory().map((h) => h.r ?? false), [false, true]);
check("맞힌 문항은 오답에서 빠짐", readPracticeWrong()[K], ["d"]);
savePracticeWrong(K, ["x"], ["y"]);
check("이번에 안 나온 예전 오답은 남음", readPracticeWrong()[K], ["d", "y"]);
savePracticeWrong(K, ["d", "y"], []);
check("모두 맞히면 목록에서 사라짐", readPracticeWrong(), {});
savePracticeRecord(K, 90, 9, 10);
savePracticeRecord(K, 40, 4, 10);
check("점수가 내려가도 최고 점수 유지", readPracticeRecords()[K].best, 90);
savePracticeRecord("math/3/1-1", 100, 3, 3, true);
check("기록 없는 단원에 다시 풀기만으로 점수가 생기지 않음", readPracticeRecords()["math/3/1-1"], undefined);
store.set("dpg-practice-wrong-v1", '{"a":1,"b":["q"]}');
check("깨진 오답 목록은 무시", readPracticeWrong(), { b: ["q"] });
clearPracticeRecords();
check("기록 지우기는 오답 목록도 지움", store.size, 0);

check("도장 단계", [undefined, 0, 79, 80, 99, 100].map(stampOf), ["none", "try", "try", "clear", "clear", "perfect"]);
const at = (m: number, d: number, h = 12, min = 0) => new Date(2027, m, d, h, min).toISOString();
const now = new Date(2027, 2, 1, 0, 5);
check("연속: 자정 전후와 달 넘김", streakDays([at(2, 1, 0, 1), at(1, 28, 23, 59), at(1, 27)], now), 3);
check("연속: 오늘 아직 안 했으면 어제부터", streakDays([at(1, 28), at(1, 27)], now), 2);
check("연속: 하루 비면 끊김", streakDays([at(1, 27), at(1, 26)], now), 0);
check("연속: 기록 없음", streakDays([], now), 0);
if (failed) process.exit(1);
