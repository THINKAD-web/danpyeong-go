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
/** 소수의 곱: 소수점을 떼고 자연수로 곱한 뒤 자리를 세어 다시 찍는다 */
const decMul = (a: string, b: string) => {
  const pl = (s: string) => s.split(".")[1]?.length ?? 0, k = pl(a) + pl(b);
  const t = String(BigInt(a.replace(".", "")) * BigInt(b.replace(".", ""))).padStart(k + 1, "0");
  return k ? `${t.slice(0, -k)}.${t.slice(-k)}`.replace(/\.?0+$/, "") : t;
};
const within = (x: number, a: number, ak: string, b: number, bk: string) => (ak === "이상" ? x >= a : x > a) && (bk === "이하" ? x <= b : x < b);
/** 어림: 그 자리의 배수를 하나씩 세어 찾는다 */
const roundTo = (x: number, k: string, u: number) => {
  let dn = 0;
  while (dn + u <= x) dn += u;
  const up = dn === x ? x : dn + u;
  return k === "올림" ? up : k === "버림" ? dn : x - dn < up - x ? dn : up;
};
const UNIT: Record<string, number> = { 십: 10, 백: 100, 천: 1000 };
const TIMES: Record<string, number> = { "1시간": 60, 하루: 24, "1m": 100, "1L": 1000 };
const LINES: Record<string, number> = { 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8 };
/** 정n각형 꼭짓점을 직접 뒤집거나 돌려 처음과 겹치는지 센다 */
const ring = (k: number): Pt[] => Array.from({ length: k }, (_, i) => [Math.cos((2 * Math.PI * i) / k), Math.sin((2 * Math.PI * i) / k)]);
const same = (p: Pt[], q: Pt[]) => p.every(([x, y]) => q.some(([u, v]) => Math.hypot(x - u, y - v) < 1e-6));
const axes = (k: number) => { const p = ring(k); return Array.from({ length: 2 * k }, (_, i) => (Math.PI * i) / (2 * k)).filter((t) => same(p.map(([x, y]) => [x * Math.cos(2 * t) + y * Math.sin(2 * t), x * Math.sin(2 * t) - y * Math.cos(2 * t)]), p)).length; };
const SHAPE: Record<string, Pt[]> = { 평행사변형: [[-3, -1], [1, -1], [3, 1], [-1, 1]], 직사각형: [[-2, -1], [2, -1], [2, 1], [-2, 1]], 마름모: [[-2, 0], [0, -1], [2, 0], [0, 1]], 이등변삼각형: [[-1, -1], [1, -1], [0, 2]] };
const halfTurn = (name: string) => { const p = SHAPE[name] ?? ring(LINES[name[1]]); return same(p.map(([x, y]) => [-x, -y]), p); };
/** 전개도를 접었을 때 가·나·다·라·마·바 면이 향하는 쪽: 한 줄은 옆면을 한 바퀴 돌고, 위·아래 면은 어느 칸에 붙어도 뚜껑과 바닥이 된다 */
const FACING = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
const netPerimeter = () => { const c = [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [1, -1]], has = (x: number, y: number) => c.some(([a, b]) => a === x && b === y); return c.reduce((s, [x, y]) => s + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !has(x + a, y + b)).length, 0); };
const run = (expr: string): number => {
  const js = expr.replace(/(\d+)[과와] (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(\d+)\/(\d+)/g, "($1/$2)").replace(/×/g, "*").replace(/÷/g, "/").replace(/\(\(/g, "((");
  if (!/^[\d+\-*/() .]+$/.test(js)) throw new Error(js);
  return Number(new Function(`return ${js}`)());
};
const irreducible = (s: string) => { const m = /(\d+)\/(\d+)/.exec(s); return !m || (Number(m[1]) < Number(m[2]) && count(Number(m[1]), (i) => +m[1] % i === 0 && +m[2] % i === 0).length === 1); };
const shoelace = (p: Pt[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
/** 꼭짓점이 한 방향으로만 다른 두 점을 이은 것이 모서리. 왼쪽 아래 뒤 꼭짓점(0,0,0)에 닿은 것만 가려진다 */
const edges = (x: number, y: number, z: number) => CORNERS.flatMap((p, i) => CORNERS.slice(i + 1).flatMap((q) => { const d = [0, 1, 2].filter((k) => p[k] !== q[k]); return d.length === 1 ? [{ len: [x, y, z][d[0]], seen: !(p.every((v) => !v) || q.every((v) => !v)) }] : []; }));
type Check = [RegExp, (m: string[], a: string, stem: string, choices: string[]) => boolean];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const CHECKS: Check[] = [
  // 2학기 1단원
  [/^다음 중 (\d+) (이상|이하|초과|미만)인 수는/, ([, x, k], a, _s, all) => all.every((c) => (k === "이상" ? +c >= +x : k === "이하" ? +c <= +x : k === "초과" ? +c > +x : +c < +x) === (c === a))],
  [/^다음 중 (\d+) (초과) (\d+) (미만)인 수는/, ([, x, j, y, k], a, _s, all) => all.every((c) => within(+c, +x, j, +y, k) === (c === a))],
  [/^(\d+)[을를] (올림|버림|반올림)하여 (.)의 자리까지/, ([, x, k, u], a) => roundTo(+x, k, UNIT[u]) === +a],
  [/^수직선에서 (\d+)에 속이 (찬|빈) 점을, (\d+)에 속이 (찬|빈) 점/, ([, x, j, y, k], a) => a === `${x} ${j === "찬" ? "이상" : "초과"} ${y} ${k === "찬" ? "이하" : "미만"}`],
  [/^(\d+) (이상|초과) (\d+) (이하|미만)인 자연수는 모두/, ([, x, j, y, k], a) => count(200, (i) => within(i, +x, j, +y, k)).length === val(a)],
  [/^(\d+) (이상) (\d+) (이하|미만)인 자연수이면서 (\d+) (이상|초과) (\d+) (이하)인/, ([, x, j, y, k, z, l, w, h], a) => count(200, (i) => within(i, +x, j, +y, k) && within(i, +z, l, +w, h)).length === val(a)],
  [/^(\d\.\d\d)[을를] 반올림하여 소수 첫째/, ([, x], a) => roundTo(Math.round(+x * 100), "반올림", 10) === Math.round(+a * 100)],
  [/^키가 (\d+)cm (이상|미만)인 사람만/, ([, x, k], a, s) => { const ok = [...s.matchAll(/([가-힣]+) (\d+)cm(?=[,일])/g)].filter((m) => (k === "이상" ? +m[2] >= +x : +m[2] < +x)); return ok.length === 1 && ok[0][1] === a; }],
  [/^(반올림|올림)하여 (.)의 자리까지 나타내면 (\d+)[이가] 되는 자연수 중에서 가장 (큰|작은)/, ([, k, u, t, w], a) => { const l = Array.from({ length: 300 }, (_, i) => +t - 150 + i).filter((i) => roundTo(i, k, UNIT[u]) === +t); return (w === "큰" ? Math.max(...l) : Math.min(...l)) === +a; }],
  [/^사과 (\d+)개를 한 상자에 10개씩/, ([, x], a) => { let left = +x, k = 0; while (left >= 10) { left -= 10; k++; } return k === val(a); }],
  [/^학생 (\d+)명이 한 대에 10명씩/, ([, x], a) => { let left = +x, k = 0; while (left > 0) { left -= 10; k++; } return k === val(a); }],
  [/^색종이가 (\d+)장 필요/, ([, x], a) => { let k = 0; while (k < +x) k += 100; return k === val(a); }],
  // 2학기 2·4단원 (식 계산은 아래 공통 검사가 맡는다)
  [/^(\d+) × (\d+) = (\d+)입니다\. 이것을 이용하여 (\S+) × (\d+\.\d+)[을를]/, ([, x, y, v, p, r], a) => +x * +y === +v && decMul(p, r) === a],
  [/^(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?)의 계산 결과는 얼마인가요/, ([, x, y], a) => decMul(x, y) === a],
  [/^(.+)의 계산 결과를 기약분수로/, ([, e], a) => near(run(e), val(a)) && irreducible(a)],
  [/^(\d+)의 (\d+)\/(\d+)[은는] 얼마인가요/, ([, x, n1, d], a) => near(+a * +d, +x * +n1)],
  [/길이가 (\S+)m인 리본의 (\S+?)[을를] 사용/, ([, f, g], a) => near(val(f) * val(g), val(a)) && irreducible(a)],
  [/^(1시간|하루|1m|1L)의 (\d+)\/(\d+)[은는] 몇/, ([, w, n1, d], a) => val(a) * +d === TIMES[w] * +n1],
  [/^가로가 ([^,]+\/\d+)m, 세로가 ([^,]+\/\d+)m인 직사각형/, ([, x, y], a) => near(shoelace([[0, 0], [val(x), 0], [val(x), val(y)], [0, val(y)]]), val(a)) && irreducible(a)],
  [/전체가 (\d+)쪽인 책.+전체의 (\d+\/\d+)[을를] 읽고.+나머지의 (\d+\/\d+)[을를]/, ([, p, f, g], a) => near(+p - +p * val(f) - val(a), (+p - +p * val(f)) * (1 - val(g)))],
  [/1분에 (\S+)L씩.+ (\d+)분 동안|무게가 (\S+)kg인 상자가 (\d+)개/, (m, a) => { const [x, k] = m.slice(1).filter(Boolean); let s = 0; for (let i = 0; i < +k; i++) s += Math.round(+x * 10); return s === Math.round(val(a) * 10); }],
  [/^가로가 (\d+\.\d)cm, 세로가 (\d+\.\d)cm인 직사각형/, ([, x, y], a) => `${decMul(x, y)}cm²` === a],
  [/0\.1을 곱해야 하는데 잘못하여 10을 곱했더니 (\d+)/, ([, x], a) => near(+a * 100, +x)],
  [/^한 시간에 (\S+)km를.+ (\d)시간 30분 동안/, ([, x, h], a) => near(+x * +h + +x / 2, val(a))],
  // 2학기 3단원
  [/완전히 겹치는 두 도형의 관계/, (_, a) => a === "합동"], [/^한 직선을 따라 접었을 때/, (_, a) => a === "선대칭도형"], [/180° 돌렸을 때/, (_, a) => a === "점대칭도형"],
  [/대응점은 차례로 .+ (변|각) (\S+)의 대응/, ([, k, x], a, _s, all) => { const to = (s: string) => [...s].map((c) => "ㄹㅁㅂ"["ㄱㄴㄷ".indexOf(c)]).join(""); const eq = (p: string, q: string) => p === q || p === [...q].reverse().join(""); return all.every((c) => eq(c.split(" ")[1], to(x)) === (c === a)) && a.startsWith(k); }],
  [/대응점은 차례로 .+변 (\S+)은 몇 cm/, ([, x], a, s) => { const from = [...x].map((c) => "ㄱㄴㄷ"["ㄹㅁㅂ".indexOf(c)]), side = new Map([...s.matchAll(/변 ([ㄱㄴㄷ]{2})이 (\d+)cm/g)].map((m) => [[...m[1]].sort().join(""), +m[2]])), p = /둘레가 (\d+)/.exec(s); if (p) side.set("ㄱㄷ", +p[1] - [...side.values()].reduce((u, v) => u + v, 0)); return side.size === 3 && side.get(from.sort().join("")) === val(a); }],
  [/대응점은 차례로 .+각 ㄴㄱㄷ이 (\d+)°, 각 ㄱㄴㄷ이 (\d+)°일 때 각 ㄹㅂㅁ/, ([, x, y], a) => +x + +y + val(a) === 180],
  [/^정(.)각형의 대칭축은/, ([, k], a) => axes(k === "사" ? 4 : LINES[k]) === val(a)],
  [/^다음 중 점대칭도형은/, (_, a, _s, all) => all.every((c) => halfTurn(c) === (c === a))],
  [/거리는 (\d+)cm입니다\. 선분 ㄴㄷ은/, ([, x], a) => val(a) - +x === +x],
  [/선분 ㄱㅇ은 (\d+)cm입니다\. 선분 ㄱㄷ은/, ([, x], a) => val(a) - +x === +x],
  [/삼각형 ㄱㄴㄷ이 있습니다\. 각 ㄱㄴㄷ이 (\d+)°일 때 각 ㄴㄱㄷ/, ([, x], a) => +x + +x + val(a) === 180],
  [/사각형 ㄱㄴㄷㄹ이 있습니다\. 변 ㄱㄴ이 (\d+)cm, 변 ㄴㄷ이 (\d+)cm일 때 이 사각형의 둘레/, ([, x, y], a) => +x + +y + +x + +y === val(a)],
  // 2학기 5단원 — 직육면체의 꼭짓점 8개를 좌표로 만들어 센다
  [/^직사각형 6개로/, (_, a) => a === "직육면체"], [/^정사각형 6개로/, (_, a) => a === "정육면체"], [/점선으로 그린 그림/, (_, a) => a === "겨냥도"], [/평면 위에 펼친 그림/, (_, a) => a === "전개도"],
  [/^직육면체에서 모서리는/, (_, a) => edges(1, 2, 3).length === val(a)], [/^직육면체에서 꼭짓점은/, (_, a) => CORNERS.length === val(a)],
  [/^직육면체에서 서로 평행한 면은/, (_, a) => FACING.filter((f, i, l) => l.some((g, j) => j > i && f.every((v, k) => v === -g[k]))).length === val(a)],
  [/^직육면체에서 한 면과 수직으로/, (_, a) => FACING.filter((f) => f[2] === 0).length === val(a)],
  [/겨냥도에서 보이지 않는 모서리는/, (_, a) => edges(1, 2, 3).filter((e) => !e.seen).length === val(a)],
  [/눈의 수가 (\d)인 면과 수직인/, ([, x], a) => [1, 2, 3, 4, 5, 6].filter((i) => i !== +x && i + +x !== 7).reduce((p, c) => p + c, 0) === +a],
  [/눈의 수가 (\d)인 면과 평행한/, ([, x], a) => +x + +a === 7],
  [/^한 모서리의 길이가 (\d+)cm인 정육면체가/, ([, x], a) => edges(+x, +x, +x).reduce((p, e) => p + e.len, 0) === val(a)],
  [/^모든 모서리의 길이의 합이 (\d+)cm인 정육면체/, ([, t], a) => edges(val(a), val(a), val(a)).reduce((p, e) => p + e.len, 0) === +t],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체가 있습니다\. 길이가 (\d+)cm인/, ([, x, y, z, k], a) => edges(+x, +y, +z).filter((e) => e.len === +k).length === val(a)],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체가 .+모든 모서리/, ([, x, y, z], a) => edges(+x, +y, +z).reduce((p, e) => p + e.len, 0) === val(a)],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체의 겨냥도/, ([, x, y, z], a) => edges(+x, +y, +z).filter((e) => e.seen).reduce((p, e) => p + e.len, 0) === val(a)],
  [/^모든 모서리의 길이의 합이 (\d+)cm인 직육면체가 있습니다\. 가로가 (\d+)cm, 세로가 (\d+)cm/, ([, t, x, y], a) => edges(+x, +y, val(a)).reduce((p, e) => p + e.len, 0) === +t],
  [/면 (.)의 위쪽에 면 마를, 면 (.)의 아래쪽에 면 바를 .+ 면 (.)[와과] 평행한/, ([, , , x], a, _s, all) => { const N = "가나다라마바", f = FACING, me = f[N.indexOf(x)]; return all.every((c) => f[N.indexOf(c[2])].every((v, i) => v === -me[i]) === (c === a)); }],
  [/^한 모서리의 길이가 (\d+)cm인 정육면체의 전개도/, ([, x], a) => netPerimeter() * +x === val(a)],
  // 2학기 6단원
  [/해가 동쪽에서/, (_, a) => a === "확실하다"], [/눈의 수가 7이 나올/, (_, a) => a === "불가능하다"], [/^'동전을 한 번 던지면/, (_, a) => a === "반반이다"],
  [/^([\d, ]+)의 평균은/, ([, l], a) => n(l).reduce((p, c) => p + c - +a, 0) === 0],
  [/(\d+)일 동안 책을 모두 (\d+)쪽/, ([, d, t], a) => Array.from({ length: +d }, () => val(a)).reduce((p, c) => p + c, 0) === +t],
  [/표입니다\.\n\n(.+)\n\n.+의 평균은 몇/, ([, l], a) => n(l).length === 4 && n(l).reduce((p, c) => p + c - val(a), 0) === 0],
  [/표입니다\.\n\n(.+)\n\n기록의 평균이 (\d+)개일 때 (\S+)의 기록은/, ([, l, m, who], a) => { const hole = l.split(", ").find((c) => c.includes("□"))!.split(" ")[0]; return n(l).length === 3 && [hole, `${hole}이`].includes(who) && n(l).reduce((p, c) => p + c - +m, 0) + val(a) - +m === 0; }],
  [/(\d+)일 동안 줄넘기를 하루 평균 (\d+)번/, ([, d, m], a) => Array.from({ length: +d }, () => +m).reduce((p, c) => p + c, 0) === val(a)],
  [/^주머니에 .+ (노란|파란) 공이 나올 가능성을 수로/, ([, c], a, s) => { const k = (x: string) => +(new RegExp(`${x} 공(?:만)? (\\d+)개`).exec(s)?.[1] ?? 0); return near(k(c) / (k("노란") + k("파란")), val(a)); }],
  [/^회전판을 똑같이 (\d+)칸으로 나누어 (\d+)칸은 노란색, (\d+)칸은 파란색/, ([, t, y, b], a) => +y + +b === +t && a === (+y / +t > 0.5 ? "~일 것 같다" : "~아닐 것 같다")],
  [/^가 모둠 (\d+)명이 .+모두 (\d+)장이고, 나 모둠 (\d+)명이 .+모두 (\d+)장/, ([, p, x, r, y], a) => { const [g, h] = [+x / +p, +y / +r]; return g !== h && a === (g > h ? `가 모둠, ${g}장` : `나 모둠, ${h}장`); }],
  [/(\d+)회까지의 수학 점수 평균은 (\d+)점입니다\. (\d+)회까지의 평균이 (\d+)점/, ([, k, m, k2, m2], a) => +k2 === +k + 1 && near((+k * +m + val(a)) / +k2, +m2) && val(a) <= 100],
  [/가능성이 가장 높은 회전판/, (_, a, s, all) => all.every((c) => c === a || n(c)[0] < n(a)[0]) && all.every((c) => n(c)[0] < n(s)[0])],
  // 1학기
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

let total = 0, figures = 0, looked = 0;
const used = new Set<RegExp>();
for (const [t, o] of [1, 2].flatMap((t) => [1, 2, 3, 4, 5, 6].map((o) => [t, o]))) {
  const items = getUnitItems("수학", 5, t, o);
  if (items.length !== 20) fail(`${t}-${o}: ${items.length}문항`);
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
    for (const m of q.explanation.matchAll(/(?<![\d/] ?|\d\.)((?:\(?\d+(?:\.\d+)?(?:[과와] \d+)?(?:\/\d+)?\)?(?: [+\-×÷] )?)+) = (\d+(?:\.\d+)?(?:[과와] \d+)?(?:\/\d+)?)(?![\d/]| [+\-×÷])/g))
      if (/[+\-×÷]/.test(m[1]) && !near(run(m[1]), val(m[2]))) fail(`${q.id}: 해설의 식이 틀림 ${m[0]}`);
    const fig = withFigure(q.id, q.stem).figure;
    if (!fig) continue;
    figures++;
    if (fig.kind !== "draw" || t === 1) continue;
    // 그림을 다시 재서 글과 맞는지 본다
    const polys = fig.shapes.flatMap((s) => (s.t === "poly" ? [s.p] : [])), dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const ratio = (pairs: [number, number][]) => pairs.every(([d, v]) => near(d / v, pairs[0][0] / pairs[0][1]));
    if (fig.name === "합동인 두 도형") {
      const [x, y] = polys, L = [0, 1, 2].map((i) => dist(x[i], x[(i + 1) % 3]));
      if (!L.every((d, i) => near(d, dist(y[i], y[(i + 1) % 3])))) fail(`${q.id}: 그림의 두 삼각형이 합동이 아님`);
      const want = ["ㄱㄴ", "ㄴㄷ", "ㄷㄱ"].map((s) => +(new RegExp(`변 ${s}이 (\\d+)cm`).exec(q.stem)?.[1] ?? 0));
      if (want[0] && !want[2]) want[2] = val(q.answer);
      if (want[0] && !ratio(L.map((d, i) => [d, want[i]]))) fail(`${q.id}: 그림의 변 길이 비율이 다름`);
      const deg = [...q.stem.matchAll(/(\d+)°/g)].map((m) => +m[1]), cos = (a: number, b: number, c: number) => (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI;
      if (deg.length && !(near(cos(L[0], L[2], L[1]), deg[0]) && near(cos(L[0], L[1], L[2]), deg[1]))) fail(`${q.id}: 그림의 각이 다름`);
      looked++;
    } else if (fig.name === "선대칭도형") {
      const p = polys[0];
      if (!same(p.map(([x, y]) => [320 - x, y]), p)) fail(`${q.id}: 그림이 선대칭이 아님`);
      const m = /변 ㄱㄴ이 (\d+)cm, 변 ㄴㄷ이 (\d+)cm/.exec(q.stem);
      if (m && !ratio([[dist(p[0], p[1]), +m[1]], [dist(p[1], p[2]), +m[2]]])) fail(`${q.id}: 그림의 변 길이 비율이 다름`);
      looked++;
    } else if (fig.name === "점대칭도형") {
      const p = polys[0], c = fig.shapes.flatMap((s) => (s.t === "circle" ? [s.c] : []))[0];
      if (!same(p.map(([x, y]) => [2 * c[0] - x, 2 * c[1] - y]), p)) fail(`${q.id}: 그림이 점대칭이 아님`);
      looked++;
    } else if (fig.name === "정육면체의 전개도") {
      if (polys.length !== 6 || new Set(polys.map((p) => p[0].join())).size !== 6) fail(`${q.id}: 전개도의 면이 6개가 아님`);
      looked++;
    } else if (fig.name === "공이 든 주머니") {
      const c = fig.shapes.flatMap((s) => (s.t === "circle" ? [s.fill] : [])), k = (x: string) => +(new RegExp(`${x} 공(?:만)? (\\d+)개`).exec(q.stem)?.[1] ?? 0);
      if (c.filter((f) => f === "sun").length !== k("노란") || c.filter((f) => f === "brand").length !== k("파란")) fail(`${q.id}: 공의 수가 다름`);
      looked++;
    } else if (fig.name === "회전판") {
      const f = fig.shapes.flatMap((s) => (s.t === "poly" ? [s.fill] : [])), w = n(q.stem);
      if (f.length !== w[0] || f.filter((x) => x === "sun").length !== w[1]) fail(`${q.id}: 회전판의 칸 수가 다름`);
      looked++;
    }
  }
}
for (const [re] of CHECKS) if (!used.has(re)) fail(`쓰이지 않은 검사 ${re}`);
console.log(`5학년 수학 ${total}문항 재검산, 그림 ${figures}개 (다시 잰 그림 ${looked}개)`);
if (failed) process.exit(1);
console.log("PASS");
