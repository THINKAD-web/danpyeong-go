/** 6학년 수학 재검산: npm run verify:math6 — 문제 글만 읽고 생성기와 다른 방법(정수 분수, 하나씩 쌓아 세기, 거꾸로 곱하기)으로 정답을 다시 구한다 */
import { getUnitItems } from "../src/lib/practice-bank";
import { withFigure, type Pt } from "../src/lib/question-figure";

let failed = 0;
const fail = (m: string) => (failed++, console.error("FAIL", m));
/** 정수 두 개로만 다루는 분수. 소수도 분수로 바꾸어 오차 없이 계산한다 */
type Q = [bigint, bigint];
const mul = (a: Q, b: Q): Q => [a[0] * b[0], a[1] * b[1]];
const div = (a: Q, b: Q): Q => [a[0] * b[1], a[1] * b[0]];
const plus = (a: Q, b: Q, k = BigInt(1)): Q => [a[0] * b[1] + k * b[0] * a[1], a[1] * b[1]];
const eq = (a: Q, b: Q) => a[0] * b[1] === b[0] * a[1];
const less = (a: Q, b: Q) => a[0] * b[1] < b[0] * a[1];
const of = (v: number | string): Q => {
  const s = String(v), f = /^(?:(\d+)[과와] )?(\d+)\/(\d+)/.exec(s);
  if (f) return plus([BigInt(f[1] ?? 0), BigInt(1)], [BigInt(f[2]), BigInt(f[3])]);
  const d = /^\d+(?:\.(\d+))?/.exec(s);
  return d ? [BigInt(d[0].replace(".", "")), BigInt(10) ** BigInt(d[1]?.length ?? 0)] : [BigInt(0), BigInt(0)];
};
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const lowest = (s: string) => { const f = /(\d+)\/(\d+)/.exec(s); if (!f) return true; const [a, b] = [+f[1], +f[2]]; return a < b && !Array.from({ length: a }, (_, i) => i + 1).some((i) => i > 1 && a % i === 0 && b % i === 0); };
const N = String.raw`((?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?)`;
/** ×, ÷, +, - 와 괄호로 된 식을 분수로 계산한다 */
function run(e: string): Q {
  const t = e.match(/(?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?|[()+×÷-]/g) ?? [];
  let i = 0;
  const atom = (): Q => { if (t[i] !== "(") return of(t[i++]); i++; const v = sum(); i++; return v; };
  const term = (): Q => { let v = atom(); while (t[i] === "×" || t[i] === "÷") v = t[i++] === "×" ? mul(v, atom()) : div(v, atom()); return v; };
  const sum = (): Q => { let v = term(); while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? plus(v, term()) : plus(v, term(), -BigInt(1)); return v; };
  return sum();
}
const SIDES: Record<string, number> = { 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8 };

/** 각기둥·각뿔을 꼭짓점과 모서리로 만들어 센다. 면의 수는 모서리를 따라 묶은 면 목록의 길이 */
const build = (n: number, kind: string) => {
  const ring = Array.from({ length: n }, (_, i) => i), up = (i: number) => (kind === "기둥" ? n + i : n);
  const faces = [ring, ...(kind === "기둥" ? [ring.map(up)] : []), ...ring.map((i) => [...new Set([i, (i + 1) % n, up((i + 1) % n), up(i)])])];
  const edges = new Map<string, [number, number]>();
  for (const f of faces) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; edges.set([a, b].sort((x, y) => x - y).join(), [a, b]); });
  return { 면: faces.length, 모서리: edges.size, 꼭짓점: new Set(faces.flat()).size, edges: [...edges.values()] };
};
const parts = (s: string) => { const m = /^([삼사오육칠팔])각(기둥|뿔)$/.exec(s)!; return { n: SIDES[m[1]], kind: m[2], ...build(SIDES[m[1]], m[2]) }; };

/** 쌓기나무 하나하나의 자리 [가로, 세로(앞이 0), 층] */
type Cube = [number, number, number];
const heap = (stem: string): Cube[] => {
  const rows = [...stem.matchAll(/^(뒷줄|가운뎃줄|앞줄): (.+)$/gm)].map((m) => m[2].split(", ").map(Number)).reverse();
  return rows.flatMap((r, y) => r.flatMap((h, x) => Array.from({ length: h || 0 }, (_, z): Cube => [x, y, z])));
};
const look = (c: Cube[], axis: 0 | 1) => { // axis 0 = 앞에서(가로줄), 1 = 오른쪽 옆에서(앞이 왼쪽)
  const seen = new Set(c.map((p) => `${p[axis]},${p[2]}`));
  return { count: seen.size, floors: Array.from({ length: 1 + Math.max(...c.map((p) => p[axis])) }, (_, i) => `${[...seen].filter((k) => k.startsWith(`${i},`)).length}층`).join(", ") };
};
const block = (a: number, b: number, c: number): Cube[] => Array.from({ length: a * b * c }, (_, i) => [i % a, Math.floor(i / a) % b, Math.floor(i / a / b)]);
/** 겉으로 드러난 면의 수: 이웃한 자리가 비었는지 하나씩 본다 */
const skin = (c: Cube[]) => { const has = new Set(c.map(String)); return c.map(([x, y, z]) => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(([p, q, r]) => !has.has(String([x + p, y + q, z + r]))).length); };
const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
const pi = (s: string) => of(/원주율: ([\d.]+)/.exec(s)![1]);
const percents = (s: string) => new Map(/\n\n(.+)\n\n/.exec(s)![1].split(", ").map((c) => { const m = /^(\S+) (\d+|□)%$/.exec(c)!; return [m[1], m[2] === "□" ? NaN : +m[2]] as [string, number]; }));

type Check = [RegExp, (m: string[], a: string, stem: string, all: string[]) => boolean];
const only = (all: string[], a: string, ok: (c: string) => boolean) => all.every((c) => ok(c) === (c === a));
const is = (word: string): Check[1] => (_, a) => a === word;
const CHECKS: Check[] = [
  // 분수·소수의 나눗셈: 답에 나누는 수를 도로 곱해 본다
  [/^(\d+) ÷ (\d+) = (\d+)입니다\. 이것을 이용하여 (\S+) ÷ (\d+)[을를]/, ([, x, y, v, p, k], a) => +y * +v === +x && y === k && eq(mul(of(a), of(k)), of(p))],
  [new RegExp(`^${N} ÷ ${N}의 몫을 (분수|대분수|소수)로`), ([, x, y, k], a) => eq(mul(of(a), of(y)), of(x)) && lowest(a) && (k === "소수" ? /\./.test(a) : /\//.test(a))],
  [/^(\d+) ÷ (\d+)의 몫을 반올림하여 소수 첫째/, ([, x, y], a) => { const t = of(a), half: Q = [BigInt(1), BigInt(20)], v: Q = [BigInt(x), BigInt(y)]; return !less(v, plus(t, half, -BigInt(1))) && less(v, plus(t, half)) && /^\d+\.\d$/.test(a); }],
  [new RegExp(`^${N} ÷ ${N}의 계산 결과`), ([, x, y], a) => eq(mul(of(a), of(y)), of(x)) && lowest(a)],
  [new RegExp(`^${N} ÷ ${N}[과와] 계산 결과가 같은 식`), ([, x, y], a, _s, all) => only(all, a, (c) => eq(run(c), div(of(x), of(y))))],
  [new RegExp(`^(?:우유|주스) ${N}L를 (\\d+)명이`), ([, x, k], a) => eq(mul(of(a), of(k)), of(x)) && lowest(a)],
  [new RegExp(`^쌀 ${N}kg을 (\\d+)봉지에`), ([, x, k], a) => eq(mul(of(a), of(k)), of(x))],
  [new RegExp(`^주스 ${N}L를 한 컵에 ${N}L씩`), ([, x, k], a) => eq(mul(of(a), of(k)), of(x))],
  [new RegExp(`^길이가 ${N}m인 (?:끈|철사)[을를] 똑같이 (\\d+)도막`), ([, x, k], a) => eq(mul(of(a), of(k)), of(x)) && lowest(a)],
  [new RegExp(`^넓이가 ${N}c?m²이고 가로가 ${N}c?m인 직사각형`), ([, x, k], a) => eq(mul(of(a), of(k)), of(x)) && lowest(a)],
  [new RegExp(`^둘레가 ${N}c?m인 정(.)각형`), ([, x, k], a) => eq(Array.from({ length: SIDES[k] }, () => of(a)).reduce((p, c) => plus(p, c)), of(x)) && lowest(a)],
  [new RegExp(`^어떤 수에 ${N}[을를] 곱했더니 ${N}[이가] 되었습니다`), ([, k, x], a) => eq(mul(of(a), of(k)), of(x)) && lowest(a)],
  [new RegExp(`^어떤 수를 ${N}(?:으)?로 나누어야 하는데 잘못하여 ${N}[을를] 곱했더니 ${N}[이가]`), ([, k, k2, x], a) => k === k2 && eq(mul(mul(of(a), of(k)), of(k)), of(x)) && lowest(a)],
  [new RegExp(`^굵기가 일정한 철근 ${N}m의 무게가 ${N}kg`), ([, l, w], a) => eq(mul(of(a), of(l)), of(w)) && lowest(a)],
  [new RegExp(`^어느 자전거가 (\\d+)km를 가는 데 ${N}시간`), ([, d, t], a) => eq(mul(of(a), of(t)), of(d)) && lowest(a)],
  [new RegExp(`^길이가 ${N}m인 길의 한쪽에 처음부터 끝까지 나무 (\\d+)그루`), ([, l, k], a) => { let at: Q = [BigInt(0), BigInt(1)]; for (let i = 1; i < +k; i++) at = plus(at, of(a)); return eq(at, of(l)); }],
  [new RegExp(`^쌀 ${N}kg을 한 봉지에 (\\d+)kg씩`), ([, x, k], a) => { const [n, rest] = a.split(", "); let left = of(x), c = 0; while (!less(left, of(k))) { left = plus(left, of(k), -BigInt(1)); c++; } return c === parseInt(n) && eq(left, of(rest)); }],
  [new RegExp(`^어느 자동차가 휘발유 ${N}L로 ${N}km`), ([, g, d], a) => eq(mul(of(a), of(g)), of(d))],
  // 각기둥과 각뿔
  [/^각기둥에서 서로 평행하고 합동인/, is("밑면")], [/^각기둥의 옆면은 모두/, is("직사각형")], [/^각뿔의 옆면은 모두/, is("삼각형")],
  [/^다음 중 각기둥에 대한 설명/, is("두 밑면은 서로 평행하다.")],
  [/^밑면의 모양이 (.)각형인 각(기둥|뿔)의 이름/, ([, n, k], a) => a === `${n}각${k}`],
  [/^(.각(?:기둥|뿔))에서 (면|모서리|꼭짓점)/, ([, s, k], a) => parts(s)[k as "면"] === parseInt(a)],
  [/^모서리가 모두 (\d+)개인 각(기둥|뿔)/, ([, v, k], a, _s, all) => only(all, a, (c) => parts(c).kind === k && parts(c).모서리 === +v)],
  [/^면의 수와 꼭짓점의 수의 합이 (\d+)개인 각(기둥|뿔)/, ([, v, k], a, _s, all) => only(all, a, (c) => parts(c).kind === k && parts(c).면 + parts(c).꼭짓점 === +v)],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정(.)각형이고, 높이가 (\d+)cm인 각기둥이/, ([, s, n, h], a) => { const k = SIDES[n]; return total(build(k, "기둥").edges.map(([p, q]) => (p < k === q < k ? +s : +h))) === parseInt(a); }],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정(.)각형이고, 옆면이 모두 두 변의 길이가 (\d+)cm/, ([, s, n, l], a) => { const k = SIDES[n]; return total(build(k, "뿔").edges.map(([p, q]) => (p < k && q < k ? +s : +l))) === parseInt(a); }],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정(.)각형이고, 높이가 (\d+)cm인 각기둥의 전개도/, ([, s, n, h], a) => total(Array.from({ length: SIDES[n] }, () => +s * +h)) === parseInt(a)],
  // 비와 비율
  [/^(\d+)에 대한 (\d+)의 비/, ([, x, y], a) => a === `${y} : ${x}`], [/^(\d+)의 (\d+)에 대한 비/, ([, x, y], a) => a === `${x} : ${y}`],
  [/^비 (\d+) : (\d+)의 비율을 (분수|소수)로/, ([, x, y, k], a) => eq(mul(of(a), of(y)), of(x)) && (k === "소수" ? /\./ : /\//).test(a) && lowest(a)],
  [new RegExp(`^비율 ${N}[을를] 백분율로`), ([, x], a) => eq(div(of(a), of(100)), of(x))],
  [/학생 (\d+)명 중에서 안경을 쓴 학생은 (\d+)명/, ([, t, g], a) => eq(mul(of(a), of(t)), of(+g * 100))],
  [/^정가가 (\d+)원인 물건을 할인하여 (\d+)원에/, ([, p, s], a) => eq(plus(of(p), div(mul(of(p), of(a)), of(100)), -BigInt(1)), of(s))],
  [/^소금 (\d+)g을 물에 녹여 소금물 (\d+)g/, ([, s, w], a) => eq(mul(of(a), of(w)), of(+s * 100))],
  [/^정가가 (\d+)원인 가방을 (\d+)% 할인/, ([, p, d], a) => eq(div(mul(of(p), of(100 - +d)), of(100)), of(a))],
  [/6학년 학생의 (\d+)%인 (\d+)명/, ([, d, g], a) => eq(div(mul(of(a), of(d)), of(100)), of(g))],
  [/^공 던지기 놀이에서 (\S+?)(?:이?[은는]) (\d+)번 중 (\d+)번, (\S+?)(?:이?[은는]) (\d+)번 중 (\d+)번/, ([, p, t, g, p2, t2, g2], a) => { const [x, y] = [div(of(g), of(t)), div(of(g2), of(t2))], [who, v] = a.split(", "); return !eq(x, y) && who === (less(y, x) ? p : p2) && eq(div(of(v), of(100)), less(y, x) ? x : y); }],
  [/^어느 자동차가 (\d+)km를 가는 데 (\d+)시간/, ([, d, t], a) => eq(mul(of(a), of(t)), of(d))],
  // 여러 가지 그래프
  [/띠 모양에 나타낸/, is("띠그래프")], [/원 모양에 나타낸/, is("원그래프")], [/^하루 동안 시간에 따라 기온/, is("꺾은선그래프")],
  [/가장 (많은|적은) 학생이 고른 항목은/, ([, k], a, s) => { const p = percents(s), v = p.get(a)!; return total([...p.values()]) === 100 && [...p].every(([n, x]) => n === a || (k === "많은" ? x < v : x > v)); }],
  [/□.+\n\n(\S+)의 비율은 몇 %/, ([, n], a, s) => { const p = percents(s); return Number.isNaN(p.get(n)) && total([...p.values()].filter((v) => !Number.isNaN(v))) + parseInt(a) === 100; }],
  [/조사한 학생이 모두 (\d+)명일 때 (\S+?)[을를] 고른 학생은 몇 명/, ([, t, n], a, s) => total([...percents(s).values()]) === 100 && percents(s).get(n)! * +t === parseInt(a) * 100],
  [/^학생 (\d+)명이 .+고른 학생이 (\d+)명이었습니다\. 띠그래프로/, ([, t, g], a) => parseInt(a) * +t === +g * 100],
  [/\n\n(\S+)의 비율은 (\S+)의 비율의 몇 배/, ([, x, y], a, s) => percents(s).get(y)! * parseInt(a) === percents(s).get(x)],
  [/\n\n(\S+?)[을를] 고른 학생이 (\d+)명일 때 조사한 학생은/, ([, n, g], a, s) => percents(s).get(n)! * parseInt(a) === +g * 100],
  [/^전체 길이가 (\d+)cm인 띠그래프에서 \S+의 비율이 (\d+)%/, ([, l, v], a) => parseInt(a) * 100 === +l * +v],
  [/학생 (\d+)명 중에서 운동을 좋아하는 학생은 (\d+)%이고, 그중에서 (\d+)%/, ([, t, x, y], a) => parseInt(a) * 10000 === +t * +x * +y],
  [/모두 (\d+)명일 때 (\S+?)[을를] 고른 학생은 (\S+?)[을를] 고른 학생보다/, ([, t, x, y], a, s) => +t * percents(s).get(x)! - +t * percents(s).get(y)! === parseInt(a) * 100],
  // 직육면체의 겉넓이와 부피: 1cm 쌓기나무를 하나씩 쌓아 센다
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체의 (부피|겉넓이)/, ([, x, y, z, k], a) => { const c = block(+x, +y, +z); return (k === "부피" ? c.length : total(skin(c))) === parseInt(a) && a.endsWith(k === "부피" ? "cm³" : "cm²"); }],
  [/^한 모서리의 길이가 (\d+)cm인 정육면체의 (부피|겉넓이)/, ([, x, k], a) => { const c = block(+x, +x, +x); return (k === "부피" ? c.length : total(skin(c))) === parseInt(a) && a.endsWith(k === "부피" ? "cm³" : "cm²"); }],
  [/^부피가 1cm³인 쌓기나무를 가로에 (\d+)개, 세로에 (\d+)개씩 놓고 (\d+)층/, ([, x, y, z], a) => block(+x, +y, +z).length === parseInt(a)],
  [/^(\d+)m³는 몇 cm³/, ([, x], a) => a === `${x}${"00".repeat(3)}cm³`], [/^(\d+)cm³는 몇 m³/, ([, x], a) => x === `${parseInt(a)}${"00".repeat(3)}` && a.endsWith("m³") && !a.endsWith("cm³")],
  [/^한 밑면의 넓이가 (\d+)cm²이고 높이가 (\d+)cm인 직육면체의 부피/, ([, s, h], a) => total(Array.from({ length: +h }, () => +s)) === parseInt(a)],
  [/^부피가 (\d+)cm³이고 가로가 (\d+)cm, 세로가 (\d+)cm/, ([, v, x, y], a) => block(+x, +y, parseInt(a)).length === +v],
  [/^겉넓이가 (\d+)cm²인 정육면체/, ([, s], a) => total(skin(block(parseInt(a), parseInt(a), parseInt(a)))) === +s],
  [/^모든 모서리의 길이의 합이 (\d+)cm인 정육면체의 부피/, ([, t], a) => { let e = 1; while (e * 12 < +t) e++; return e * 12 === +t && block(e, e, e).length === parseInt(a); }],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체 모양의 떡/, ([, x, y, z], a) => { let e = 1; while (e < +x && e < +y && e < +z) e++; return block(e, e, e).length === parseInt(a); }],
  [/각각 (\d)배로 늘였습니다\. .+의 (부피|겉넓이)의 몇 배/, ([, k, w], a) => { const f = (e: number) => (w === "부피" ? block(e, e, e).length : total(skin(block(e, e, e)))); return f(2 * +k) === f(2) * parseInt(a); }],
  // 공간과 입체
  [/^쌓기나무로 쌓은 모양을 위에서 본 모양은 몇 층/, is("1층")],
  [/쌓은 쌓기나무는 모두 몇 개인가요/, (_, a, s) => heap(s).length === parseInt(a)],
  [/^쌓기나무를 1층에 (\d+)개, 2층에 (\d+)개, 3층에 (\d+)개/, ([, x, y, z], a) => +x >= +y && +y >= +z && parseInt(a) - +x - +y === +z],
  [/가장 높은 곳은 몇 층/, (_, a, s) => heap(s).some((c) => c[2] + 1 === parseInt(a)) && !heap(s).some((c) => c[2] >= parseInt(a))],
  [/2층에 놓인 쌓기나무는/, (_, a, s) => heap(s).filter((c) => c[2] === 1).length === parseInt(a)],
  [/이 모양을 앞에서 보면 왼쪽부터/, (_, a, s) => look(heap(s), 0).floors === a],
  [/이 모양을 오른쪽 옆에서 보면 왼쪽부터/, (_, a, s) => look(heap(s), 1).floors === a],
  [/이 모양을 앞에서 보면 쌓기나무의 면은/, (_, a, s) => look(heap(s), 0).count === parseInt(a)],
  [/모두 (\d+)개 쌓았을 때 □ 자리/, ([, t], a, s) => heap(s.replace("□,", `${parseInt(a)},`).replace(/□$/m, `${parseInt(a)}`)).length === +t],
  [/가장 작은 직육면체를 만들려고/, (_, a, s) => { const c = heap(s), [x, y, z] = [0, 1, 2].map((i) => 1 + Math.max(...c.map((p) => p[i]))), has = new Set(c.map(String)); return block(x, y, z).filter((p) => !has.has(String(p))).length === parseInt(a); }],
  [/앞에서 본 모양: 왼쪽부터 (.+)\n오른쪽 옆에서 본 모양: 왼쪽부터 (.+)\n/, ([, f, d], a) => { // 가능한 모양을 모두 만들어 가장 많은 것을 찾는다
    let best = 0;
    for (let i = 0; i < 3 ** 6; i++) {
      const h = Array.from({ length: 6 }, (_, j) => (Math.floor(i / 3 ** j) % 3) + 1), c = h.flatMap((v, j) => Array.from({ length: v }, (_, z): Cube => [j % 3, Math.floor(j / 3), z]));
      if (c.length > best && look(c, 0).floors === f && look(c, 1).floors === d) best = c.length;
    }
    return best === parseInt(a);
  }],
  [/에 (\d)개씩 쌓아 정육면체를 .+\. (.) 면에만/, ([, n, k], a) => skin(block(+n, +n, +n)).filter((v) => v === { 한: 1, 두: 2, 세: 3 }[k]).length === parseInt(a)],
  // 비례식과 비례배분
  [/^비례식 (\d+) : (\d+) = (\d+) : (\d+)에서 외항/, ([, p, , , s], a) => a === `${p}과 ${s}`],
  [/^(\d+) : (\d+)[과와] 비율이 같은 비/, ([, x, y], a, _s, all) => only(all, a, (c) => ints(c)[0] * +y === ints(c)[1] * +x)],
  [new RegExp(`^${N} : ${N}[을를] 가장 간단한`), ([, x, y], a, _s, all) => { const [p, q] = ints(a); return eq(div(of(x), of(y)), [BigInt(p), BigInt(q)]) && !Array.from({ length: p }, (_, i) => i + 1).some((i) => i > 1 && p % i === 0 && q % i === 0) && all.filter((c) => eq([BigInt(ints(c)[0]), BigInt(ints(c)[1])], [BigInt(p), BigInt(q)])).length === 1; }],
  [/^비례식 (.+) = (.+)에서 □에/, ([, l, r], a) => { const [p, q, x, y] = ints(`${l} ${r}`.replace("□", a)); return p * y === q * x; }],
  [/ (\d+)(?:개|장)[을를] (\S+?)이?와 (\S+?)이?가 (\d+) : (\d+)로 나누어 가지려고 합니다\. (\S+?)이?[은는] /, ([, t, p, , x, y, who], a) => { let [m, n] = [0, 0]; while (m + n < +t) { m += +x; n += +y; } return m + n === +t && (who === p ? m : n) === parseInt(a); }],
  [/(\d+)분 동안 (\d+)L의 물이 .+ (\d+)L의 물을 받으려면/, ([, t, l, w], a) => parseInt(a) * +l === +t * +w],
  [/^가로와 세로의 비가 (\d+) : (\d+)이고 둘레가 (\d+)cm/, ([, x, y, p], a) => { let k = 1; while (2 * k * (+x + +y) < +p) k++; return 2 * k * (+x + +y) === +p && k * +x * k * +y === parseInt(a); }],
  [/㉮가 (\d+)번 도는 동안 ㉯는 (\d+)번 돕니다\. ㉮가 (\d+)번/, ([, x, y, z], a) => { let [m, n] = [0, 0]; while (m < +z) { m += +x; n += +y; } return m === +z && n === parseInt(a); }],
  [/모은 돈의 비는 (\d+) : (\d+)이고, \S+ 모은 돈은 (\d+)원/, ([, x, y, m], a) => (parseInt(a) - +m) * +x === +m * +y],
  // 원: 답을 원주율로 나누어 되짚는다
  [/^원의 지름에 대한 원주의 비율/, is("원주율")],
  [/^지름이 (\d+)cm인 원의 원주/, ([, d], a, s) => eq(div(of(a), pi(s)), of(d))],
  [/^반지름이 (\d+)cm인 원의 원주/, ([, r], a, s) => eq(div(of(a), pi(s)), of(+r + +r))],
  [/^반지름이 (\d+)cm인 (?:원의 넓이|구를 위에서 본 모양의 넓이)/, ([, r], a, s) => eq(div(div(of(a), pi(s)), of(r)), of(r))],
  [/^원주가 (\S+)cm인 원의 지름/, ([, l], a, s) => eq(mul(of(a), pi(s)), of(l))],
  [/^원주가 (\S+)cm인 원의 반지름/, ([, l], a, s) => eq(mul(of(2 * parseInt(a)), pi(s)), of(l))],
  [/^(?:지름이|한 변의 길이가) (\d+)cm인 (?:원의 넓이|정사각형 안에 그릴)/, ([, d], a, s) => eq(mul(of(a), of(4)), mul(mul(of(d), of(d)), pi(s)))],
  [/^지름이 (\d+)cm인 굴렁쇠를 (\d+)바퀴/, ([, d, k], a, s) => eq(Array.from({ length: +k }, () => mul(of(d), pi(s))).reduce((p, c) => plus(p, c)), of(a))],
  [/^원주가 (\S+)cm인 원의 넓이/, ([, l], a, s) => eq(mul(mul(of(a), of(4)), pi(s)), mul(of(l), of(l)))],
  [/^반지름이 (\d+)cm인 원 모양의 종이에서 반지름이 (\d+)cm/, ([, x, y], a, s) => eq(div(of(a), pi(s)), of((+x + +y) * (+x - +y)))],
  [/^반지름이 (\d+)cm인 원이 있습니다\. .+ (\d)배로 늘여/, ([, r, k], a, s) => { const x = total(Array.from({ length: +k }, () => +r)); return eq(div(of(a), pi(s)), of(x * x)); }],
  [/^반지름이 (\d+)cm인 원을 지름을 따라/, ([, r], a, s) => eq(plus(of(a), of(+r + +r), -BigInt(1)), mul(of(r), pi(s)))],
  // 원기둥, 원뿔, 구
  [/^서로 평행하고 합동인 두 원을/, is("원기둥")], [/^원뿔에서 원뿔의 꼭짓점과/, is("모선")], [/^어느 방향에서 보아도/, is("구")], [/^다음 중 원뿔에 대한/, is("꼭짓점이 1개이다.")],
  [/(원기둥|원뿔|구)[을를] [앞옆]에서 보면 어떤/, ([, k], a) => a === { 원기둥: "직사각형", 원뿔: "이등변삼각형", 구: "원" }[k]],
  [/^(?:가로|밑변의 길이)가 (\d+)cm, .+축으로 한 바퀴 .+ 밑면의 지름/, ([, x], a) => parseInt(a) - +x === +x],
  [/^밑면의 반지름이 (\d+)cm, 높이가 \d+cm인 원기둥의 전개도에서 옆면의 가로/, ([, r], a, s) => eq(div(of(a), pi(s)), of(2 * +r))],
  [/^지름이 (\d+)cm인 반원을 지름을 축으로/, ([, d], a) => eq(plus(of(a), of(a)), of(d))],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm, 모선의 길이가 (\d+)cm인 원뿔.+둘레/, ([, r, h, l], a) => (+r) ** 2 + (+h) ** 2 === (+l) ** 2 && parseInt(a) - +l - +l - +r === +r],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm인 원기둥의 전개도에서 옆면의 넓이/, ([, r, h], a, s) => eq(div(div(of(a), of(h)), pi(s)), of(2 * +r))],
  [/^옆면의 가로가 (\S+)cm, 세로가 \d+cm인 원기둥의 전개도/, ([, w], a, s) => eq(mul(of(2 * parseInt(a)), pi(s)), of(w))],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm인 직사각형을 세로를 축으로 .+앞에서 본 모양의 넓이/, ([, x, y], a) => parseInt(a) === +x * +y + +x * +y],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm인 원기둥 모양의 롤러에 .+ (\d+)바퀴/, ([, r, h, k], a, s) => eq(div(div(div(of(a), of(k)), of(h)), pi(s)), of(2 * +r))],
];

const check = (stem: string, answer: string, all: string[]) => { const c = CHECKS.find(([re]) => re.test(stem)); return c ? { re: c[0], ok: c[1](c[0].exec(stem)!, answer, stem, all) } : null; };
let count = 0, figures = 0, looked = 0, swaps = 0;
const used = new Set<RegExp>();
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
for (const [t, o] of [1, 2].flatMap((t) => [1, 2, 3, 4, 5, 6].map((o) => [t, o]))) {
  const items = getUnitItems("수학", 6, t, o);
  if (items.length !== 20) fail(`${t}-${o}: ${items.length}문항`);
  for (const q of items) {
    count++;
    const all = [q.answer, ...q.distractors], c = check(q.stem, q.answer, all);
    if (!c) { fail(`${q.id}: 다시 계산할 방법이 없음 — ${q.stem}`); continue; }
    used.add(c.re);
    if (!c.ok) fail(`${q.id}: 정답이 다름 — ${q.stem} → ${q.answer}`);
    // 오답을 정답 자리에 넣으면 반드시 틀렸다고 나와야 한다 (검사가 헐겁지 않은지, 답이 하나뿐인지)
    for (const d of q.distractors) {
      swaps++;
      let ok = false;
      try { ok = check(q.stem, d, [d, ...all.filter((x) => x !== d)])!.ok; } catch { /* 모양이 다른 답 */ }
      if (ok) fail(`${q.id}: 오답도 맞다고 나옴 — ${q.stem} → ${d}`);
    }
    for (const m of q.explanation.matchAll(/((?:\(|(?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?)(?:[)(]| [+×÷-] |(?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?)*) = ((?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?)(?!…|\.\d|[\d/]| [+×÷-])/g))
      if (/[+×÷-]/.test(m[1]) && !eq(run(m[1]), of(m[2]))) fail(`${q.id}: 해설의 식이 틀림 ${m[0]}`);
    const fig = withFigure(q.id, q.stem).figure;
    if (!fig) continue;
    figures++;
    const words = fig.kind === "table" ? fig.rows.flat() : fig.shapes.flatMap((s) => (s.t === "text" ? [s.s] : []));
    const known = new Set<string>(q.stem.match(/\d+(?:\.\d+)?/g));
    for (const w of words) for (const x of w.match(/\d+(?:\.\d+)?/g) ?? []) if (!known.has(x)) fail(`${q.id}: 글에 없는 수 ${x} 가 그림에 있음`);
    if (fig.kind === "table") continue;
    // 그림을 다시 재서 글과 맞는지 본다
    const polys = fig.shapes.flatMap((s) => (s.t === "poly" ? [s] : [])), circles = fig.shapes.flatMap((s) => (s.t === "circle" && s.r > 4 ? [s] : []));
    const wide = (p: Pt[]) => Math.max(...p.map((v) => v[0])) - Math.min(...p.map((v) => v[0])), tall = (p: Pt[]) => Math.max(...p.map((v) => v[1])) - Math.min(...p.map((v) => v[1]));
    const area = (p: Pt[]) => Math.abs(total(p.map(([x, y], i) => x * p[(i + 1) % p.length][1] - y * p[(i + 1) % p.length][0]))) / 2;
    const bad = (m: string) => fail(`${q.id}: ${m} — ${q.stem.replace(/\n/g, " ")}`), nums = ints(q.stem);
    if (fig.name === "띠그래프" || fig.name === "원그래프") {
      if (/\n\n/.test(q.stem)) {
        const p = [...percents(q.stem).values()], sure = total(p.filter((v) => !Number.isNaN(v))), a = polys.map((s) => area(s.p));
        // 원은 여러 각형으로 그리므로 조금 넉넉하게 잰다
        if (a.length !== 4 || !p.every((v, i) => Math.abs((a[i] / total(a)) * 100 - (Number.isNaN(v) ? 100 - sure : v)) < 0.15)) bad("그래프의 비율이 다름");
      } else if (!near(area(polys[1].p) / area(polys[0].p), nums[1] / 100)) bad("띠의 길이가 다름");
    } else if (fig.name === "쌓기나무") {
      const m = /가로에 (\d+)개, 세로에 (\d+)개씩 놓고 (\d+)층/.exec(q.stem), e = /에 (\d)개씩 쌓아 정육면체/.exec(q.stem), c6 = m ? block(+m[1], +m[2], +m[3]) : e ? block(+e[1], +e[1], +e[1]) : heap(q.stem);
      const has = new Set(c6.map(String)), open = (d: Cube) => c6.filter(([x, y, z]) => !has.has(String([x + d[0], y + d[1], z + d[2]]))).length;
      const n = (f: string) => polys.filter((s) => s.fill === f).length;
      if (n("soft") !== open([0, -1, 0]) || n("grid") !== open([1, 0, 0]) || n("white") !== open([0, 0, 1])) bad("쌓기나무 그림의 면 수가 다름");
    } else if (fig.name === "위에서 본 모양") {
      if (words.filter((w) => /^[\d?]$/.test(w)).join() !== [...q.stem.matchAll(/^(?:뒷줄|가운뎃줄|앞줄): (.+)$/gm)].flatMap((m) => m[1].split(", ")).join().replace("□", "?")) bad("칸의 수가 다름");
    } else if (fig.name === "앞과 옆에서 본 모양") {
      if (polys.length !== total([...q.stem.matchAll(/(\d)층/g)].map((m) => +m[1]))) bad("보이는 면의 수가 다름");
    } else if (fig.name === "각기둥" || fig.name === "각뿔") {
      const m = /정(.)각형/.exec(q.stem);
      if (m) {
        const n = SIDES[m[1]], all6 = [...polys.map((s) => s.p), ...fig.shapes.flatMap((s) => (s.t === "line" ? [s.p] : []))], keys = new Set<string>();
        for (const p of all6) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (p.length > 2 || i === 0) keys.add([a, b].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).sort().join("|")); });
        if (keys.size !== build(n, fig.name.slice(1)).모서리) bad(`그림의 모서리가 ${keys.size}개`);
      }
    } else if (fig.name === "각기둥의 전개도") {
      const n = SIDES[/정(.)각형/.exec(q.stem)![1]], r = polys.filter((s) => s.fill === "soft"), b = polys.filter((s) => s.fill === "white");
      if (r.length !== n || b.length !== 2 || !b.every((s) => s.p.length === n) || !near(wide(r[0].p) / tall(r[0].p), nums[0] / nums[1])) bad("전개도가 다름");
      const side = (p: Pt[]) => p.map((a, i) => Math.hypot(a[0] - p[(i + 1) % n][0], a[1] - p[(i + 1) % n][1]));
      if (!b.every((s) => side(s.p).every((l) => near(l, wide(r[0].p))))) bad("밑면의 변과 옆면의 가로가 다름");
    } else if (fig.name === "원기둥의 전개도") {
      const r = circles.filter((s) => s.fill === "white").map((s) => s.r);
      if (r.length !== 2 || !near(wide(polys[0].p), 2 * Math.PI * r[0]) || !near(r[0], r[1])) bad("옆면의 가로가 밑면의 둘레와 다름");
      if (/^밑면/.test(q.stem) && tall(polys[0].p) > 20.001 && !near(tall(polys[0].p) / r[0], nums[1] / nums[0])) bad("높이의 비율이 다름");
    } else if (fig.name === "원을 오려 낸 종이") {
      if (!near(circles[0].r / circles[1].r, nums[0] / nums[1])) bad("두 원의 비율이 다름");
    } else if (fig.name === "맞물린 톱니바퀴") {
      if ((polys[0].p.length / 4) * nums[0] !== (polys[1].p.length / 4) * nums[1]) bad("톱니 수가 다름");
    } else if (fig.name === "똑같이 나눈 끈") {
      if (polys.length !== nums[1] || polys.some((s) => !near(wide(s.p), wide(polys[0].p)))) bad("도막 수가 다름");
    } else if (/^돌리기 전의 직/.test(fig.name)) {
      if (!near(wide(polys[0].p) / tall(polys[0].p), nums[0] / nums[1])) bad("도형의 비율이 다름");
    } else continue;
    looked++;
  }
}
for (const [re] of CHECKS) if (!used.has(re)) fail(`쓰이지 않은 검사 ${re}`);
if (looked < 50) fail(`다시 잰 그림이 ${looked}개뿐`);
console.log(`6학년 수학 ${count}문항 재검산, 오답 바꿔 넣기 ${swaps}번, 그림 ${figures}개 (다시 잰 그림 ${looked}개)`);
if (failed) process.exit(1);
console.log("PASS");
