/** 3·4학년 수학 검증: npm run verify:math34 — 비슷한 문제가 몰리지 않는지, 다시 만든 세 단원의 답이 맞는지 (문제 글만 읽고 다시 계산) */
import { getUnitItems, PRACTICE_UNITS } from "../src/lib/practice-bank";
import type { PracticeItem } from "../src/lib/practice-types";
import { withFigure } from "../src/lib/question-figure";

let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}
const template = (s: string) => s.replace(/[\d./]+/g, "#").replace(/\s+/g, " ");
const repeated: string[] = [];
const josa: string[] = [];
for (const [g, units] of Object.entries(PRACTICE_UNITS["수학"]))
  for (const u of units) {
    const items = getUnitItems("수학", Number(g), u.term, u.order);
    const n = new Map<string, number>();
    for (const q of items) {
      const k = `${template(q.stem)} → ${q.answer}`;
      n.set(k, (n.get(k) ?? 0) + 1);
      if (/[2459]이었|[0136-8]였/.test(q.stem + q.explanation)) josa.push(q.id);
      const d = /^(\d+) ÷/.exec(q.stem);
      if (d && Number(d[1]) < 100 && q.explanation.includes("백의 자리부터")) josa.push(q.id);
    }
    for (const [k, c] of n) if (c > 2) repeated.push(`${g}학년 ${u.term}-${u.order} ${c}번: ${k}`);
  }
check("수학: 숫자만 다르고 답까지 같은 문제는 한 단원에 두 개까지", repeated.length === 0, repeated);
check("수학: 숫자 뒤 조사와 '백의 자리부터' 해설", josa.length === 0, josa);

const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** "사과 9명, 배 10명" → [이름, 수][] */
const pairs = (s: string) => s.split("\n\n")[1].split(", ").map((x) => /^(.+) (\d+|□)(?:명|도|개)$/.exec(x)!).map((m): [string, number] => [m[1], m[2] === "□" ? NaN : Number(m[2])]);
const top = (l: [string, number][], f: (...n: number[]) => number) => { const v = f(...l.map((x) => x[1])); const hit = l.filter((x) => x[1] === v); return hit.length === 1 ? hit[0][0] : "여럿"; };
const RULES: [RegExp, (s: string) => string | ((c: string) => boolean)][] = [
  [/^(\d+) ÷ (\d+) = □$/, (s) => { const [a, b] = nums(s); return a % b ? "?" : String(a / b); }],
  [/^색종이/, (s) => { const [a, b] = nums(s); return a % b ? "?" : `${a / b}장`; }],
  [/나머지가 될 수 없는/, (s) => (c) => Number(c) >= nums(s)[0]],
  [/몫과 나머지를 구하세요/, (s) => { const [a, b] = nums(s); return `몫 ${Math.floor(a / b)}, 나머지 ${a % b}`; }],
  [/^학생 .+ 몇 모둠/, (s) => { const [a, b] = nums(s); return `${Math.floor(a / b)}모둠, ${a % b}명`; }],
  [/^어떤 수를 .+어떤 수는 얼마/, (s) => { const [b, c, r] = nums(s); return r < b ? String(b * c + r) : "?"; }],
  [/^사과 .+상자는 적어도/, (s) => { const [a, b] = nums(s); return `${Math.ceil(a / b)}개`; }],
  [/가장 많은 학생이/, (s) => top(pairs(s), Math.max)],
  [/가장 적은 학생이/, (s) => top(pairs(s), Math.min)],
  [/조사한 학생은 모두/, (s) => `${pairs(s).reduce((t, x) => t + x[1], 0)}명`],
  [/^그림그래프에서 큰/, (s) => { const n = nums(s); return `${n[2] * 10 + n[3]}명`; }],
  [/합계/, (s) => { const l = pairs(s); const hole = l.find((x) => Number.isNaN(x[1]))![0]; return s.split("\n\n")[2].startsWith(`${hole}을`) ? `${l.at(-1)![1] - l.slice(0, -1).reduce((t, x) => t + (x[1] || 0), 0)}명` : "?"; }],
  [/^마을별 학생 수/, (s) => { const [a, b] = nums(s); return `${a > b ? "가" : "나"} 마을, ${Math.abs(a - b)}명`; }],
  [/^세 마을/, (s) => { const n = nums(s), t = n[0] + n[1] + n[2]; return `큰 그림 ${Math.floor(t / 10)}개, 작은 그림 ${t % 10}개`; }],
  [/^학급 문고/, (s) => { const n = nums(s); return `${2 * (n[0] + n[1] + n[2])}권`; }],
  [/시간이 지날수록/, (s) => {
    const v = pairs(s).map((x) => x[1]), signs = v.slice(1).map((x, i) => Math.sign(x - v[i])).join("").replace(/(-?1)\1+/g, "$1");
    return { "1": "계속 올라갔다", "-1": "계속 내려갔다", "1-1": "올라갔다가 내려갔다" }[signs] ?? "?";
  }],
  [/가장 높은 때/, (s) => top(pairs(s), Math.max)],
  [/세로 눈금 (\d+)칸이 (\d+)도/, (s) => { const [k, t] = nums(s); return `${t / k}도`; }],
  [/나타내기에 가장 알맞은 것/, () => (c) => /변화/.test(c)],
  [/가장 많이 오른 때/, (s) => { const l = pairs(s); const d = l.slice(1).map((x, i): [string, number] => [`${l[i][0]}와 ${x[0]} 사이`, x[1] - l[i][1]]); return top(d, Math.max); }],
  [/^해바라기/, (s) => { const [a, b] = nums(s); return `약 ${(a + b) / 2}cm`; }],
  [/3월과 6월의 판매량/, (s) => { const l = pairs(s); return `${Math.abs(l[3][1] - l[0][1])}개`; }],
  [/가장 많이 판 달과 가장 적게 판 달/, (s) => { const v = pairs(s).map((x) => x[1]); return `${Math.max(...v) - Math.min(...v)}개`; }],
  [/줄어든 요일/, (s) => { const l = pairs(s), d = l.filter((x, i) => i && x[1] < l[i - 1][1]); return d.length === 1 ? d[0][0] : "여럿"; }],
];
const right = (q: PracticeItem, c: string) => {
  const rule = RULES.find(([re]) => re.test(q.stem));
  if (!rule) throw new Error(`규칙 없음: ${q.id} ${q.stem}`);
  const want = rule[1](q.stem);
  return typeof want === "string" ? want === c : want(c);
};
const used = new Set<number>();
for (const [g, t, o] of [[3, 2, 2], [3, 2, 6], [4, 2, 5]]) {
  const items = getUnitItems("수학", g, t, o);
  items.forEach((q) => used.add(RULES.findIndex(([re]) => re.test(q.stem))));
  check(`${g}학년 ${t}-${o}: 20문제, 답이 맞음`, items.length === 20 && items.every((q) => right(q, q.answer)), items.filter((q) => !right(q, q.answer)).map((q) => q.id));
  check(`${g}학년 ${t}-${o}: 오답을 정답 자리에 넣으면 모두 걸림`, items.every((q) => new Set([q.answer, ...q.distractors]).size === 4 && q.distractors.every((c) => !right(q, c))), items.filter((q) => q.distractors.some((c) => right(q, c))).map((q) => q.id));
}
check("쓰지 않은 규칙이 없음", used.size === RULES.length, RULES.filter((_, i) => !used.has(i)).map((r) => String(r[0])));
const graphs = getUnitItems("수학", 4, 2, 5).filter((q) => q.stem.includes("\n\n"));
check("꺾은선그래프 문제에는 모두 그림이 있음", graphs.every((q) => withFigure(q.id, q.stem).figure));
console.log(failed ? `\n실패 ${failed}` : "\n모두 통과");
process.exit(failed ? 1 : 0);
