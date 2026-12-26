/** 5학년 수학 재검산: npm run verify:math5 — 문제 글만 읽고 생성기와 다른 방법(하나씩 세기, 식 직접 계산, 좌표 넓이)으로 정답을 다시 구한다 */
import { getUnitItems } from "../src/lib/practice-bank";
import { withFigure, type Pt } from "../src/lib/question-figure";

let failed = 0;
const fail = (m: string) => (failed++, console.error("FAIL", m));
const n = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
/** "3과 1/2L", "3/4", "0.6", "12cm²" → 수 */
const val = (s: string) => {
  const m = /^(?:(\d+)[과와] )?(\d+)\/(\d+)/.exec(s);
  return m ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : (n(s)[0] ?? NaN);
};
const count = (to: number, ok: (i: number) => boolean) => Array.from({ length: to }, (_, i) => i + 1).filter(ok);
const run = (expr: string): number => {
  const js = expr.replace(/(\d+)[과와] (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(\d+)\/(\d+)/g, "($1/$2)").replace(/×/g, "*").replace(/÷/g, "/").replace(/\(\(/g, "((");
  if (!/^[\d+\-*/() .]+$/.test(js)) throw new Error(js);
  return Number(new Function(`return ${js}`)());
};
const irreducible = (s: string) => { const m = /(\d+)\/(\d+)/.exec(s); return !m || (Number(m[1]) < Number(m[2]) && count(Number(m[1]), (i) => +m[1] % i === 0 && +m[2] % i === 0).length === 1); };
const shoelace = (p: Pt[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

type Check = [RegExp, (m: string[], a: string, stem: string, choices: string[]) => boolean];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const CHECKS: Check[] = [
  [/^(.+)의 계산 결과는 (?:얼마|무엇)인가요\?$/, ([, e], a) => near(run(e), val(a)) && irreducible(a)],
  [/^(.+?)[을를] 계산하여 (?:기약분수|대분수)로/, ([, e], a) => near(run(e), val(a)) && irreducible(a)],
  [/^(\d+ - (\d+ × \d+) \+ \d+)에서 가장 먼저/, ([, , e], a) => a === e],
  [/식으로 바른 것은/, (_, a, s) => { const [x, y, z] = n(s); return run(a) === Array.from({ length: y }, () => x).reduce((p, c) => p + c, 0) - z; }],
  [/^한 권에 (\d+)원인 공책 (\d)권과 (\d+)원짜리/, ([, p, k, e], a) => { let left = 5000 - +e; for (let i = 0; i < +k; i++) left -= +p; return left === val(a) && left > 0; }],
  [/^어떤 수에 (\d+)[을를] 곱한 다음 (\d+)[을를] 더했더니 (\d+)/, ([, b, c, t], a) => count(200, (i) => i * +b + +c === +t).join() === a],
  [/\( \)를 없애고/, (_, a, _s, all) => all.every((c) => (run(c) === run(c.replace(/[()]/g, ""))) === (c === a))],
  [/^(\d+)의 약수를 모두 쓴/, ([, x], a) => count(+x, (i) => +x % i === 0).join(", ") === a],
  [/^다음 중 (\d+)의 배수는/, ([, x], a, _s, all) => all.every((c) => (+c % +x === 0) === (c === a))],
  [/^(\d+)의 배수를 가장 작은 수부터.*때 (\d)번째/, ([, x, k], a) => count(500, (i) => i % +x === 0)[+k - 1] === +a],
  [/^(\d+)[과와] (\d+)의 최대공약수/, ([, x, y], a) => count(+x, (i) => +x % i === 0 && +y % i === 0).at(-1) === +a],
  [/^(\d+)[과와] (\d+)의 최소공배수/, ([, x, y], a) => count(+x * +y, (i) => i % +x === 0 && i % +y === 0)[0] === +a],
  [/^(\d+)의 약수는 모두 몇 개/, ([, x], a) => count(+x, (i) => +x % i === 0).length === val(a)],
  [/^연필 (\d+)자루와 지우개 (\d+)개|^가로가 (\d+)cm, 세로가 (\d+)cm인 직사각형 모양의 종이/, (m, a) => { const [x, y] = m.slice(1).filter(Boolean).map(Number); return count(x, (i) => x % i === 0 && y % i === 0).at(-1) === val(a); }],
  [/빨간 버스는 (\d+)분마다, 파란 버스는 (\d+)분마다/, ([, x, y], a) => { const t = count(300, (i) => i % +x === 0 && i % +y === 0)[0]; return t < 60 && a === `오전 9시 ${t}분`; }],
  [/최대공약수가 (\d+)입니다/, ([, x], a) => count(+x, (i) => +x % i === 0).length === val(a)],
  [/한 \S+에 .+ (\d+)개씩 있습니다\. \S+ (\d+)\S+이면/, ([, k, c], a) => +k * +c === val(a)],
  [/\n□ (.+)\n△ (.+)\n\n(.+)$/, ([, X, Y, ask], a, _s, all) => {
    const x = n(X), y = n(Y), plus = x.every((v, i) => y[i] - v === y[0] - x[0]);
    const f = (v: number) => (plus ? v + y[0] - x[0] : (v * y[0]) / x[0]);
    if (!x.every((v, i) => near(f(v), y[i]))) return false;
    if (/관계를 바르게 말한/.test(ask)) return plus && a === `△는 □보다 ${y[0] - x[0]}만큼 크다.`;
    if (/식으로/.test(ask)) return all.every((c) => { const [l, r] = c.split(" = "); const ok = x.every((v, i) => { const sub = (e: string) => run(e.replace("□", String(v)).replace("△", String(y[i]))); return near(sub(l), sub(r)); }); return ok === (c === a); });
    const g = n(ask)[0];
    return /^□가/.test(ask) ? near(f(g), +a) : near(f(+a), g);
  }],
  [/나이는 (\d+)살, 형의 나이는 (\d+)살입니다\. .+나이가 (\d+)살이 되면/, ([, x, y, z], a) => +z - +x + +y === val(a)],
  [/통나무를 (\d+)도막으로/, ([, x], a) => { let pieces = 1, cut = 0; while (pieces < +x) { pieces++; cut++; } return cut === val(a); }],
  [/서울이 오후 1시일 때 \S+은 (낮 12|오전 11)시입니다\. \S+이 오후 (\d+)시/, ([, t, h], a) => a === `오후 ${+h + 13 - n(t)[0]}시`],
  [/^(\d+\/\d+)[과와] 크기가 같은 분수/, ([, f], a, s, all) => all.every((c) => near(val(c), val(f)) === (c === a)) && (!/분모가 (\d+)인/.test(s) || a.endsWith(`/${/분모가 (\d+)인/.exec(s)![1]}`))],
  [/^(\d+\/\d+) = □\/(\d+)입니다/, ([, f, d], a) => near(val(f), +a / +d)],
  [/^(\d+\/\d+)[이가] 있습니다\. 이 분수를 기약분수로/, ([, f], a, _s, all) => near(val(f), val(a)) && irreducible(a) && all.filter((c) => near(val(c), val(f)) && irreducible(c)).length === 1],
  [/^(\S+?)[과와] (\S+?)[을를] 가장 작은 공통분모로/, ([, f, g], a) => { const [x, y] = a.split(", "), d = n(x)[1]; return near(val(x), val(f)) && near(val(y), val(g)) && d === n(y)[1] && count(d, (i) => i % n(f)[1] === 0 && i % n(g)[1] === 0)[0] === d; }],
  [/^(\S+?)[과와] (\S+) 중에서 더 큰/, ([, f, g], a) => !near(val(f), val(g)) && a === (val(f) > val(g) ? f : g)],
  [/가장 큰 분수는/, (_, a, _s, all) => all.every((c) => c === a || val(c) < val(a) - 1e-9)],
  [/분모와 분자의 합이 (\d+)이고, 기약분수로 나타내면 (\d+\/\d+)/, ([, t, f], a, _s, all) => all.every((c) => (n(c)[0] + n(c)[1] === +t && near(val(c), val(f))) === (c === a))],
  [/오전에 (\S+)L, 오후에 (\S+)L/, ([, f, g], a) => near(val(f) + val(g), val(a)) && irreducible(a)],
  [/^어떤 수에 (\S+?)[을를] 더했더니 (\S+?)[이가] 되었습니다/, ([, f, g], a) => near(val(a) + val(f), val(g)) && irreducible(a)],
  [/색 테이프 1m 중에서 (\S+?)m는 .+, (\S+?)m는/, ([, f, g], a) => near(val(a) + val(f) + val(g), 1) && irreducible(a)],
  [/^한 변의 길이가 (\d+)cm인 정([오육팔])각형의 둘레/, ([, x, k], a) => { let s = 0; for (let i = 0; i < { 오: 5, 육: 6, 팔: 8 }[k as "오"]; i++) s += +x; return s === val(a); }],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm인 직사각형의 넓이/, ([, x, y], a) => shoelace([[0, 0], [+x, 0], [+x, +y], [0, +y]]) === val(a)],
  [/^한 변의 길이가 (\d+)cm인 정사각형의 넓이/, ([, x], a) => shoelace([[0, 0], [+x, 0], [+x, +x], [0, +x]]) === val(a)],
  [/^밑변의 길이가 (\d+)cm, 높이가 (\d+)cm인 평행사변형/, ([, x, h], a) => shoelace([[0, 0], [+x, 0], [+x + 3, +h], [3, +h]]) === val(a)],
  [/^밑변의 길이가 (\d+)cm, 높이가 (\d+)cm인 삼각형/, ([, x, h], a) => shoelace([[0, 0], [+x, 0], [2, +h]]) === val(a)],
  [/^두 대각선의 길이가 각각 (\d+)cm, (\d+)cm/, ([, x, y], a) => shoelace([[0, +y / 2], [+x / 2, 0], [+x, +y / 2], [+x / 2, +y]]) === val(a)],
  [/^(\d+)m²는 몇 cm²/, ([, x], a) => +x * 100 * 100 === val(a)],
  [/^윗변의 길이가 (\d+)cm, 아랫변의 길이가 (\d+)cm, 높이가 (\d+)cm/, ([, t, b, h], a) => shoelace([[0, 0], [+b, 0], [1 + +t, +h], [1, +h]]) === val(a)],
  [/^넓이가 (\d+)cm²이고 밑변의 길이가 (\d+)cm인 삼각형/, ([, s, x], a) => shoelace([[0, 0], [+x, 0], [1, val(a)]]) === +s],
  [/^둘레가 (\d+)cm이고 가로가 (\d+)cm/, ([, p, x], a) => { const y = count(+p, (i) => +x + i + +x + i === +p)[0]; return shoelace([[0, 0], [+x, 0], [+x, y], [0, y]]) === val(a); }],
];

let total = 0, figures = 0;
const used = new Set<RegExp>();
for (let o = 1; o <= 6; o++) {
  const items = getUnitItems("수학", 5, 1, o);
  if (items.length !== 20) fail(`1-${o}: ${items.length}문항`);
  for (const q of items) {
    total++;
    const c = CHECKS.find(([re]) => re.test(q.stem));
    if (!c) { fail(`${q.id}: 다시 계산할 방법이 없음 — ${q.stem}`); continue; }
    used.add(c[0]);
    const all = [q.answer, ...q.distractors];
    if (!c[1](c[0].exec(q.stem)!, q.answer, q.stem, all)) fail(`${q.id}: 정답이 다름 — ${q.stem} → ${q.answer}`);
    // 답이 하나인지: 값이 같은 보기가 있으면 안 된다 (기약분수·공통분모를 묻는 문항은 위에서 따로 확인)
    if (/^[\d과와 /.]+(cm²?|m|L|개|원|명|번|살)?$/.test(q.answer) && !/기약분수로 나타내면 무엇|이 분수를|분자의 합이/.test(q.stem) && q.distractors.some((d) => near(val(d), val(q.answer)))) fail(`${q.id}: 정답과 값이 같은 보기`);
    // 해설 속 식도 맞는지
    for (const m of q.explanation.matchAll(/(?<![\d/] ?)((?:\(?\d+(?:[과와] \d+)?(?:\/\d+)?\)?(?: [+\-×÷] )?)+) = (\d+(?:[과와] \d+)?(?:\/\d+)?)(?![\d/]| [+\-×÷])/g))
      if (/[+\-×÷]/.test(m[1]) && !near(run(m[1]), val(m[2]))) fail(`${q.id}: 해설의 식이 틀림 ${m[0]}`);
    if (withFigure(q.id, q.stem).figure) figures++;
  }
}
for (const [re] of CHECKS) if (!used.has(re)) fail(`쓰이지 않은 검사 ${re}`);
console.log(`5학년 수학 ${total}문항 재검산, 그림 ${figures}개`);
if (failed) process.exit(1);
console.log("PASS");
