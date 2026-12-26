/** 오늘의 5문제·문제 신고 검증: npm run verify:daily */
import { existsSync } from "fs";
import { DAILY_GRADES, dailySet } from "../src/lib/daily";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { findPracticeItem } from "../src/lib/practice-bank";

let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 86_400_000).toISOString().slice(0, 10));

for (const g of DAILY_GRADES) {
  const year = days("2026-12-26", 400).map((d) => ({ d, set: dailySet(g, d) }));
  check(`${g}학년 400일: 날마다 서로 다른 5문제, 보기 4개에 정답 하나`, year.every(({ set }) => new Set(set.map((q) => q.id)).size === 5 && set.every((q) => new Set(q.choices).size === 4 && q.choices.includes(q.answer))));
  const term1 = year.filter(({ d }) => d.slice(5, 7) >= "03" && d.slice(5, 7) <= "08");
  check(`${g}학년 3~8월에는 1학기 문제만`, term1.length > 100 && term1.every(({ set }) => set.every((q) => q.unitKey.split("/")[2].startsWith("1-"))));
  const winter = days("2026-12-26", 65).flatMap((d) => dailySet(g, d).map((q) => q.id));
  check(`${g}학년 겨울방학 65일 동안 겹치는 문제 없음`, new Set(winter).size === winter.length, winter.length - new Set(winter).size);
  check(`${g}학년 같은 날은 늘 같은 문제`, JSON.stringify(dailySet(g, "2027-01-05")) === JSON.stringify(dailySet(g, "2027-01-05")));
  check(`${g}학년 신고할 문항을 찾을 수 있음`, year.slice(0, 60).every(({ set }) => set.every((q) => findPracticeItem(q.id)?.unitKey === q.unitKey)));
}
check("없는 문항은 신고할 수 없음", ["", "math-3-1-2-p999", "math-9-1-1-p1", "math-3-1-99-p1", "x'; drop", "math-3-1-2-p1 "].every((id) => findPracticeItem(id) === null));
check("그림 파일", ["📅", "🔥", "⭐", "🏆"].every((e) => existsSync(`public${emoji3dSrc(e)}`)));
if (failed) process.exit(1);
