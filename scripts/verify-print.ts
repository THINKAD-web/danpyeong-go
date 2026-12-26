/** 인쇄용 학습지 검증: npm run verify:print — A·B형 나누기와 쪽 나누기 */
import { allPracticeParams, getUnitItems, subjectFromSlug } from "../src/lib/practice-bank";
import { byLevel, packColumns, partItems, shortChoices } from "../src/lib/print-sheet";

let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}
const units = allPracticeParams().map((p) => {
  const [t, o] = p.unit.split("-").map(Number);
  return { key: `${p.subject}/${p.grade}/${p.unit}`, items: byLevel(getUnitItems(subjectFromSlug(p.subject)!, Number(p.grade), t, o)) };
});
const bad = (f: (u: (typeof units)[number]) => boolean) => units.filter(f).map((u) => u.key);
const none = (name: string, ids: string[]) => check(name, ids.length === 0, ids);

none("단원마다 20문제, A형과 B형은 10문제씩", bad(({ items }) => items.length !== 20 || partItems(items, "a").length !== 10 || partItems(items, "b").length !== 10));
none("A형과 B형을 합치면 20문제이고 겹치지 않음", bad(({ items }) => new Set([...partItems(items, "a"), ...partItems(items, "b")].map((q) => q.id)).size !== 20));
none("A형과 B형의 난이도 차이는 한 문제까지", bad(({ items }) => (["E", "M", "H"] as const).some((l) => Math.abs(partItems(items, "a").filter((q) => q.level === l).length - partItems(items, "b").filter((q) => q.level === l).length) > 1)));
none("긴 보기는 두 칸으로 놓지 않음", units.flatMap((u) => u.items).filter((q) => [q.answer, ...q.distractors].some((c) => c.length > 14) && shortChoices([q.answer, ...q.distractors])).map((q) => q.id));

for (let seed = 1; seed <= 300; seed++) {
  let x = seed;
  const h = Array.from({ length: 1 + (seed % 30) }, () => 30 + ((x = (x * 48271) % 2147483647) % 420));
  const pages = packColumns(h, 600, 800, 20);
  const order = pages.flat(2);
  const fits = pages.every((p, i) => p.length <= 2 && p.every((c) => c.length > 0 && (c.length === 1 || c.reduce((s, k) => s + h[k], 0) - 20 <= (i ? 800 : 600))));
  if (order.join() !== h.map((_, i) => i).join() || !fits) check(`쪽 나누기 ${seed}`, false, pages);
}
check("쪽 나누기: 번호 순서대로 빠짐없이, 단 높이를 넘지 않음 (300가지)", failed === 0);
check("한 단보다 긴 문제도 빠지지 않음", JSON.stringify(packColumns([100, 999, 100], 300, 300)) === "[[[0],[1]],[[2]]]");
check("마지막 여백은 넘쳐도 됨", packColumns([150, 160], 300, 300, 20)[0].length === 1 && packColumns([150, 160], 300, 300)[0].length === 2);

console.log(failed ? `\n실패 ${failed}` : "\n모두 통과");
process.exit(failed ? 1 : 0);
