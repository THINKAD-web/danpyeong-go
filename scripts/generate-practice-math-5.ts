/**
 * 공개 연습용 5학년 수학 문항 생성기 (1학기 6단원, 단원당 20문항) — AI·DB 사용 안 함
 * 정답은 코드로 계산하고 오답은 자주 하는 실수로 만든다. 같은 시드라 다시 실행해도 결과가 같다.
 *
 * 실행: npx tsx scripts/generate-practice-math-5.ts   → src/data/practice/수학-5.json
 * 검증: npm run verify:practice-bank && npm run verify:math5  (정답을 다른 방법으로 다시 계산)
 */
import { writeFileSync } from "fs";
import { join } from "path";
import { buildUnit, frac, gwa, iga, int, type Item, type Level, NAMES, pick, q, type Rng, type UnitDef } from "./practice-math-kit";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
/** 기약분수(대분수) */
const low = (n: number, d: number) => frac(n / gcd(n, d), d / gcd(n, d));
/** 조건에 맞는 수가 나올 때까지 다시 뽑는다 */
function until<T>(r: Rng, make: (r: Rng) => T, ok: (v: T) => boolean): T {
  for (let i = 0; i < 5000; i++) {
    const v = make(r);
    if (ok(v)) return v;
  }
  throw new Error("조건에 맞는 수를 찾지 못함");
}
/** 이름 뒤 주어 조사: 도윤이가 / 지호가 */
const nameGa = (n: string) => ((n.charCodeAt(n.length - 1) - 0xac00) % 28 ? `${n}이가` : `${n}가`);
/** 이름 + 네/의 앞: 도윤이의 / 지호의 */
const nameUi = (n: string) => ((n.charCodeAt(n.length - 1) - 0xac00) % 28 ? `${n}이의` : `${n}의`);

// ── 1. 자연수의 혼합 계산 ─────────────────────────────────
const u1: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const [a, b, c] = until(r, (r) => [int(r, 30, 80), int(r, 11, 29), int(r, 4, 19)], ([a, b, c]) => a - b - c > 0);
      const v = a - b + c;
      return q("E", `${a} - ${b} + ${c}의 계산 결과는 얼마인가요?`, v, [a - b - c, a + b - c, v + 10], `덧셈과 뺄셈이 섞여 있으면 앞에서부터 차례로 계산해요. ${a} - ${b} = ${a - b}, ${a - b} + ${c} = ${v}입니다.`);
    },
    (r) => {
      const [k, b, c] = until(r, (r) => [int(r, 3, 12), int(r, 2, 8), int(r, 2, 6)], ([k, b, c]) => b !== c && (k * b) % c === 0);
      const a = k * b, v = k * c;
      return q("E", `${a} ÷ ${b} × ${c}의 계산 결과는 얼마인가요?`, v, [a % (b * c) === 0 ? a / (b * c) : v + c, k + c, v - c, v + b], `곱셈과 나눗셈이 섞여 있으면 앞에서부터 차례로 계산해요. ${a} ÷ ${b} = ${k}, ${k} × ${c} = ${v}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = until(r, (r) => [int(r, 31, 60), int(r, 3, 6), int(r, 3, 8), int(r, 2, 19)], ([a, b, c]) => a > b * c);
      return q("E", `${a} - ${b} × ${c} + ${d}에서 가장 먼저 계산해야 하는 부분은 어디인가요?`, `${b} × ${c}`, [`${a} - ${b}`, `${c} + ${d}`, `${a} + ${d}`], `덧셈, 뺄셈, 곱셈이 섞여 있으면 곱셈을 먼저 계산해요. 그래서 ${b} × ${c}부터 계산합니다.`);
    },
  ],
  M: [
    (r) => {
      const [a, b, c, d] = until(r, (r) => [int(r, 11, 40), int(r, 3, 9), int(r, 3, 9), int(r, 5, 25)], ([a, b, c, d]) => a + b * c - d > 0);
      const v = a + b * c - d;
      return q("M", `${a} + ${b} × ${c} - ${d}의 계산 결과는 얼마인가요?`, v, [(a + b) * c - d, a + b * c + d, v + 10], `곱셈을 먼저 계산해요. ${b} × ${c} = ${b * c}, ${a} + ${b * c} = ${a + b * c}, ${a + b * c} - ${d} = ${v}입니다.`);
    },
    (r) => {
      const [a, b, c] = until(r, (r) => [int(r, 40, 90), int(r, 12, 30), int(r, 5, 19)], ([a, b, c]) => a - b - c > 9);
      const v = a - (b + c);
      return q("M", `${a} - (${b} + ${c})의 계산 결과는 얼마인가요?`, v, [a - b + c, v + 10, v - 1, b + c], `( )가 있으면 ( ) 안을 먼저 계산해요. ${b} + ${c} = ${b + c}, ${a} - ${b + c} = ${v}입니다.`);
    },
    (r) => {
      const [a, k, c, d] = until(r, (r) => [int(r, 30, 70), int(r, 3, 9), int(r, 2, 8), int(r, 3, 20)], ([a, k]) => a > k);
      const b = k * c, v = a - k + d;
      return q("M", `${a} - ${b} ÷ ${c} + ${d}의 계산 결과는 얼마인가요?`, v, [a - k - d, v + 10, v - 2, a + k + d], `나눗셈을 먼저 계산해요. ${b} ÷ ${c} = ${k}, ${a} - ${k} = ${a - k}, ${a - k} + ${d} = ${v}입니다.`);
    },
    (r) => {
      const [a, b, c] = until(r, (r) => [int(r, 5, 12), int(r, 4, 9), int(r, 6, 25)], ([a, b, c]) => a * b > c + 5 && a !== b);
      const n = pick(r, NAMES);
      return q("M", `사탕이 한 봉지에 ${a}개씩 ${b}봉지 있었습니다. ${nameGa(n)} 친구들에게 ${c}개를 나누어 주었습니다. 남은 사탕 수를 구하는 식으로 바른 것은 무엇인가요?`, `${a} × ${b} - ${c}`, [`${a} × ${b} + ${c}`, `(${a} + ${b}) × ${c}`, `${a} + ${b} × ${c}`], `전체 사탕 수는 ${a} × ${b}이고 나누어 준 ${c}개를 빼요. 그래서 ${a} × ${b} - ${c}입니다.`);
    },
  ],
  H: [
    (r) => {
      const [a, b, c, d, e] = until(r, (r) => [int(r, 10, 40), int(r, 2, 6), int(r, 9, 20), int(r, 3, 8), int(r, 2, 6)], ([, b, c, d, e]) => (b * (c - d)) % e === 0 && c - d > 1);
      const x = c - d, v = a + (b * x) / e;
      return q("H", `${a} + ${b} × (${c} - ${d}) ÷ ${e}의 계산 결과는 얼마인가요?`, v, [((a + b) * x) % e === 0 ? ((a + b) * x) / e : v + 7, a + b * x, v + 3, v - 2], `( ) 안을 먼저 계산하고 곱셈, 나눗셈을 앞에서부터 계산해요. ${c} - ${d} = ${x}, ${b} × ${x} = ${b * x}, ${b * x} ÷ ${e} = ${(b * x) / e}, ${a} + ${(b * x) / e} = ${v}입니다.`);
    },
    (r) => {
      const p = int(r, 6, 12) * 100, k = int(r, 2, 4), s = int(r, 3, 9) * 100;
      const v = 5000 - (p * k + s);
      return q("H", `한 권에 ${p}원인 공책 ${k}권과 ${s}원짜리 지우개 한 개를 사고 5000원을 냈습니다. 거스름돈은 얼마인가요?`, `${v}원`, [`${5000 - p * k + s}원`, `${5000 - p - s}원`, `${p * k + s}원`, `${v + 100}원`], `물건값의 합을 ( )로 묶어 빼요. 5000 - (${p} × ${k} + ${s}) = 5000 - ${p * k + s} = ${v}이므로 ${v}원입니다.`);
    },
    (r) => {
      const [x, b, c] = until(r, (r) => [int(r, 4, 15), int(r, 3, 8), int(r, 4, 20)], () => true);
      const t = x * b + c;
      return q("H", `어떤 수에 ${b}를 곱한 다음 ${c}를 더했더니 ${t}${iga(t)} 되었습니다. 어떤 수는 얼마인가요?`, x, [x + 1, x - 1, x + b, t - c], `거꾸로 계산해요. ${t} - ${c} = ${t - c}, ${t - c} ÷ ${b} = ${x}입니다.`);
    },
  ],
};
const u1Fixed: Item[] = [
  { l: "H", s: "다음 중 ( )를 없애고 계산해도 결과가 같은 식은 무엇인가요?", a: "12 + (9 - 4)", d: ["20 - (9 - 4)", "3 × (9 - 4)", "36 ÷ (9 - 3)"], e: "12 + (9 - 4) = 17이고 12 + 9 - 4 = 17로 같아요. 나머지는 ( )를 없애면 20 - 9 - 4 = 7, 3 × 9 - 4 = 23, 36 ÷ 9 - 3 = 1로 결과가 달라집니다." },
];

// ── 2. 약수와 배수 ────────────────────────────────────────
const list = (a: number[]) => a.join(", ");
const u2: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const n = pick(r, [6, 8, 9, 10, 14, 15, 16, 20, 21, 25]), d = divisors(n);
      const miss = d.filter((x) => x !== 1), noSelf = d.filter((x) => x !== n), extra = [...d, pick(r, [3, 4, 5, 7].filter((x) => n % x))].sort((a, b) => a - b);
      return q("E", `${n}의 약수를 모두 쓴 것은 무엇인가요?`, list(d), [list(miss), list(noSelf), list(extra)], `${n}을 나누어떨어지게 하는 수를 모두 찾아요. 1과 ${n}도 약수이므로 ${list(d)}입니다.`);
    },
    (r) => {
      const n = int(r, 4, 9), k = int(r, 5, 12), v = n * k;
      return q("E", `다음 중 ${n}의 배수는 무엇인가요?`, v, [v + 1, v - 1, v + 2, v - 2].filter((x) => x % n), `${n} × ${k} = ${v}이므로 ${v}${iga(v)} ${n}의 배수입니다.`);
    },
    (r) => {
      const n = int(r, 3, 12), k = int(r, 3, 6);
      return q("E", `${n}의 배수를 가장 작은 수부터 차례로 쓸 때 ${k}번째 수는 얼마인가요?`, n * k, [n * (k + 1), n * (k - 1), n + k], `${n}의 배수는 ${n}을 1배, 2배, 3배 … 한 수예요. ${k}번째 수는 ${n} × ${k} = ${n * k}입니다.`);
    },
  ],
  M: [
    (r) => {
      const [g, a, b] = until(r, (r) => [pick(r, [4, 6, 8, 9, 10, 12]), int(r, 2, 5), int(r, 2, 7)], ([, a, b]) => a < b && gcd(a, b) === 1);
      const x = g * a, y = g * b, small = divisors(g).at(-2)!;
      return q("M", `${x}${gwa(x)} ${y}의 최대공약수는 얼마인가요?`, g, [small, lcm(x, y), g * 2, 1], `두 수를 모두 나누어떨어지게 하는 가장 큰 수를 찾아요. ${x} = ${g} × ${a}, ${y} = ${g} × ${b}이므로 최대공약수는 ${g}입니다.`);
    },
    (r) => {
      const [x, y] = until(r, (r) => [int(r, 4, 18), int(r, 6, 24)], ([x, y]) => x < y && gcd(x, y) > 1 && y % x !== 0 && lcm(x, y) <= 90);
      const v = lcm(x, y);
      return q("M", `${x}${gwa(x)} ${y}의 최소공배수는 얼마인가요?`, v, [x * y, gcd(x, y), v * 2, y * 2], `${x}의 배수이면서 ${y}의 배수인 수 중 가장 작은 수를 찾아요. ${x} × ${v / x} = ${v}, ${y} × ${v / y} = ${v}이므로 최소공배수는 ${v}입니다.`);
    },
    (r) => {
      const n = pick(r, [12, 18, 24, 28, 30, 32, 36, 40, 42]), c = divisors(n).length;
      return q("M", `${n}의 약수는 모두 몇 개인가요?`, `${c}개`, [`${c - 2}개`, `${c - 1}개`, `${c + 1}개`], `${n}의 약수는 ${list(divisors(n))}이므로 모두 ${c}개입니다.`);
    },
  ],
  H: [
    (r) => {
      const [g, a, b] = until(r, (r) => [pick(r, [4, 6, 8, 9, 12]), int(r, 2, 5), int(r, 3, 7)], ([, a, b]) => a < b && gcd(a, b) === 1);
      return q("H", `연필 ${g * a}자루와 지우개 ${g * b}개를 최대한 많은 학생에게 남김없이 똑같이 나누어 주려고 합니다. 몇 명에게 나누어 줄 수 있나요?`, `${g}명`, [`${divisors(g).at(-2)}명`, `${g * 2}명`, `${a + b}명`, `${g + 1}명`], `${g * a}${gwa(g * a)} ${g * b}의 최대공약수를 구해요. 최대공약수가 ${g}이므로 ${g}명에게 나누어 줄 수 있습니다.`);
    },
    (r) => {
      const [x, y] = until(r, (r) => [int(r, 6, 15), int(r, 8, 20)], ([x, y]) => x < y && gcd(x, y) > 1 && y % x !== 0 && lcm(x, y) < 60);
      const v = lcm(x, y);
      return q("H", `어느 정류장에서 빨간 버스는 ${x}분마다, 파란 버스는 ${y}분마다 출발합니다. 두 버스가 오전 9시에 동시에 출발했다면 다음번에 동시에 출발하는 시각은 언제인가요?`, `오전 9시 ${v}분`, [`오전 9시 ${x + y}분`, `오전 9시 ${y - x}분`, `오전 9시 ${y * 2}분`, `오전 9시 ${v - x}분`], `${x}${gwa(x)} ${y}의 최소공배수는 ${v}예요. ${v}분마다 동시에 출발하므로 오전 9시 ${v}분입니다.`.replace(`${v}예요`, `${v}이에요`));
    },
    (r) => {
      const [g, a, b] = until(r, (r) => [pick(r, [4, 5, 6, 8, 9, 12]), int(r, 2, 5), int(r, 2, 6)], ([, a, b]) => a > b && gcd(a, b) === 1);
      return q("H", `가로가 ${g * a}cm, 세로가 ${g * b}cm인 직사각형 모양의 종이를 남김없이 잘라 크기가 같은 가장 큰 정사각형을 여러 장 만들려고 합니다. 정사각형의 한 변의 길이는 몇 cm인가요?`, `${g}cm`, [`${divisors(g).at(-2)}cm`, `${g * a - g * b}cm`, `${g * 2}cm`, `${g + 1}cm`], `${g * a}${gwa(g * a)} ${g * b}의 최대공약수를 구해요. 최대공약수가 ${g}이므로 한 변은 ${g}cm입니다.`);
    },
  ],
};
const u2Fixed: Item[] = [
  { l: "H", s: "어떤 두 수의 최대공약수가 12입니다. 이 두 수의 공약수는 모두 몇 개인가요?", a: "6개", d: ["12개", "5개", "4개"], e: "두 수의 공약수는 최대공약수의 약수와 같아요. 12의 약수는 1, 2, 3, 4, 6, 12이므로 모두 6개입니다." },
];

// ── 3. 대응 관계 ──────────────────────────────────────────
const RATES: [string, string, string, string, number][] = [
  ["세발자전거", "대", "바퀴", "개", 3], ["자동차", "대", "바퀴", "개", 4], ["문어", "마리", "다리", "개", 8], ["잠자리", "마리", "다리", "개", 6], ["오각형", "개", "변", "개", 5], ["달걀판", "판", "달걀", "개", 10],
];
const pair = (xs: number[], f: (x: number) => number) => `□ ${list(xs)}\n△ ${list(xs.map(f))}`;
const ask = "□와 △ 사이의 대응 관계를 나타낸 표입니다.\n\n";
const u3: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const [a, ua, b, ub, k] = pick(r, RATES), n = int(r, 6, 12);
      return q("E", `${a} 한 ${ua}에 ${b === "변" ? "변이" : b === "달걀" ? "달걀이" : `${b}가`} ${k}${ub}씩 있습니다. ${a}${a.endsWith("형") || a.endsWith("판") ? "이" : "가"} ${n}${ua}이면 ${b}${b === "바퀴" || b === "다리" ? "는" : "은"} 모두 몇 ${ub}인가요?`, `${n * k}${ub}`, [`${n + k}${ub}`, `${(n - 1) * k}${ub}`, `${(n + 1) * k}${ub}`], `${b}의 수는 ${a} 수의 ${k}배예요. ${n} × ${k} = ${n * k}이므로 ${n * k}${ub}입니다.`);
    },
    (r) => {
      const k = int(r, 3, 9), s = int(r, 1, 3), xs = [0, 1, 2, 3].map((i) => s + i);
      return q("E", `${ask}${pair(xs, (x) => x + k)}\n\n□와 △ 사이의 관계를 바르게 말한 것은 무엇인가요?`, `△는 □보다 ${k}만큼 크다.`, [`△는 □보다 ${k}만큼 작다.`, `△는 □의 ${k}배이다.`, `△는 □보다 ${k + 1}만큼 크다.`], `${xs[0]}과 ${xs[0] + k}, ${xs[1]}과 ${xs[1] + k}처럼 △는 항상 □보다 ${k}만큼 큽니다.`);
    },
  ],
  M: [
    (r) => {
      const k = int(r, 3, 9), s = int(r, 1, 3), xs = [0, 1, 2, 3].map((i) => s + i);
      return q("M", `${ask}${pair(xs, (x) => x * k)}\n\n□와 △ 사이의 대응 관계를 식으로 바르게 나타낸 것은 무엇인가요?`, `△ = □ × ${k}`, [`△ = □ + ${k}`, `△ = □ ÷ ${k}`, `□ = △ × ${k}`], `□에 ${k}를 곱하면 △가 돼요. ${xs[1]} × ${k} = ${xs[1] * k}처럼 모두 맞으므로 △ = □ × ${k}입니다.`);
    },
    (r) => {
      const k = int(r, 4, 12), s = int(r, k + 2, k + 8), xs = [0, 1, 2, 3].map((i) => s + i), n = s + int(r, 7, 12);
      return q("M", `${ask}${pair(xs, (x) => x - k)}\n\n□가 ${n}일 때 △는 얼마인가요?`, n - k, [n + k, n - k + 1, n - k - 1], `△는 □보다 ${k}만큼 작아요. ${n} - ${k} = ${n - k}입니다.`);
    },
    (r) => {
      const n = pick(r, NAMES), d = int(r, 2, 5), a = int(r, 10, 12), y = int(r, 15, 20);
      return q("M", `올해 ${n}의 나이는 ${a}살, 형의 나이는 ${a + d}살입니다. ${n}의 나이가 ${y}살이 되면 형은 몇 살인가요?`.replaceAll(`${n}의`, nameUi(n)), `${y + d}살`, [`${y - d}살`, `${y}살`, `${y + d + 1}살`], `형은 ${nameUi(n)} 나이보다 항상 ${d}살 많아요. ${y} + ${d} = ${y + d}이므로 ${y + d}살입니다.`);
    },
  ],
  H: [
    (r) => {
      const n = int(r, 6, 12);
      return q("H", `긴 통나무를 한 번 자르면 2도막, 두 번 자르면 3도막이 됩니다. 통나무를 ${n}도막으로 만들려면 몇 번 잘라야 하나요?`, `${n - 1}번`, [`${n}번`, `${n + 1}번`, `${n - 2}번`], `도막 수는 자른 횟수보다 1만큼 커요. ${n} - 1 = ${n - 1}이므로 ${n - 1}번 잘라야 합니다.`);
    },
    (r) => {
      const k = int(r, 3, 9), s = int(r, 1, 3), xs = [0, 1, 2, 3].map((i) => s + i), m = int(r, 8, 15);
      return q("H", `${ask}${pair(xs, (x) => x * k)}\n\n△가 ${m * k}일 때 □는 얼마인가요?`, m, [m * k - k, m + 1, m - 1], `△는 □의 ${k}배이므로 □는 △를 ${k}로 나눈 수예요. ${m * k} ÷ ${k} = ${m}입니다.`);
    },
    (r) => {
      const d = pick(r, [1, 2]), city = d === 1 ? "베이징" : "방콕", h = int(r, 4, 9);
      return q("H", `서울이 오후 1시일 때 ${city}은 ${d === 1 ? "낮 12시" : "오전 11시"}입니다. ${city}이 오후 ${h}시일 때 서울은 몇 시인가요?`, `오후 ${h + d}시`, [`오후 ${h - d}시`, `오후 ${h}시`, `오후 ${h + d + 1}시`], `서울 시각은 ${city} 시각보다 ${d}시간 빨라요. ${h} + ${d} = ${h + d}이므로 오후 ${h + d}시입니다.`);
    },
  ],
};

// ── 4. 약분과 통분 ────────────────────────────────────────
const proper = (r: Rng, lo = 3, hi = 9) => until(r, (r) => { const d = int(r, lo, hi); return [int(r, 1, d - 1), d]; }, ([n, d]) => gcd(n, d) === 1);
const u4: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const [n, d] = proper(r), k = int(r, 2, 5);
      return q("E", `${n}/${d}${gwa(n)} 크기가 같은 분수는 무엇인가요?`, `${n * k}/${d * k}`, [`${n + k}/${d + k}`, `${n * k}/${d}`, `${n}/${d * k}`], `분모와 분자에 0이 아닌 같은 수를 곱하면 크기가 같아요. 분모와 분자에 각각 ${k}를 곱하면 ${n * k}/${d * k}입니다.`);
    },
    (r) => {
      const [n, d] = proper(r), k = int(r, 3, 6);
      return q("E", `${n}/${d} = □/${d * k}입니다. □에 알맞은 수는 얼마인가요?`, n * k, [n + d * k - d, n, n * k + 1, n * k - 1], `분모 ${d}에 ${k}를 곱하면 ${d * k}이므로 분자에도 ${k}를 곱해요. ${n} × ${k} = ${n * k}입니다.`);
    },
    (r) => {
      const [n, d] = proper(r), k = int(r, 2, 6);
      return q("E", `${n * k}/${d * k}${gwa(n * k)} 크기가 같은 분수 중에서 분모가 ${d}인 분수는 무엇인가요?`, `${n}/${d}`, [`${n + 1}/${d}`, `${n - 1 || n + 2}/${d}`, `${n * k}/${d}`], `분모와 분자를 각각 ${k}로 나누면 ${n}/${d}입니다.`);
    },
  ],
  M: [
    (r) => {
      const [n, d] = proper(r, 3, 9), k = pick(r, [4, 6, 8, 9]), p = divisors(k)[1];
      return q("M", `${n * k}/${d * k}${iga(n * k)} 있습니다. 이 분수를 기약분수로 나타내면 무엇인가요?`, `${n}/${d}`, [`${(n * k) / p}/${(d * k) / p}`, `${n}/${d * k}`, `${n + 1}/${d + 1}`], `분모와 분자를 두 수의 최대공약수 ${k}로 나누어요. 기약분수는 ${n}/${d}이고, ${(n * k) / p}/${(d * k) / p}는 더 약분할 수 있습니다.`);
    },
    (r) => {
      const [a, b, c, d] = until(r, (r) => [...proper(r, 4, 12), ...proper(r, 4, 12)], ([, b, , d]) => b < d && gcd(b, d) > 1 && d % b !== 0);
      const m = lcm(b, d), x = (a * m) / b, y = (c * m) / d;
      return q("M", `${a}/${b}${gwa(a)} ${c}/${d}를 가장 작은 공통분모로 통분하면 무엇인가요?`, `${x}/${m}, ${y}/${m}`, [`${a * d}/${b * d}, ${c * b}/${b * d}`, `${a}/${m}, ${c}/${m}`, `${y}/${m}, ${x}/${m}`, `${x + 1}/${m}, ${y}/${m}`], `${b}${gwa(b)} ${d}의 최소공배수 ${m}을 공통분모로 해요. 그래서 ${x}/${m}, ${y}/${m}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = until(r, (r) => [...proper(r, 3, 9), ...proper(r, 3, 9)], ([a, b, c, d]) => b !== d && a !== c && a * d !== b * c && Math.abs(a / b - c / d) < 0.2);
      const m = lcm(b, d), big = a / b > c / d;
      const A = `${a}/${b}`, C = `${c}/${d}`;
      return q("M", `${A}${gwa(a)} ${C} 중에서 더 큰 분수는 무엇인가요?`, big ? A : C, [big ? C : A, "두 분수의 크기가 같다", `${a + c}/${b + d}`], `통분하면 ${A} = ${(a * m) / b}/${m}, ${C} = ${(c * m) / d}/${m}이에요. 분자가 더 큰 ${big ? A : C}${iga(big ? a : c)} 더 큽니다.`);
    },
  ],
  H: [
    (r) => {
      const f = until(r, (r) => [proper(r, 3, 12), proper(r, 3, 12), proper(r, 3, 12), proper(r, 3, 12)], (f) => {
        const v = f.map(([n, d]) => n / d).sort((a, b) => b - a), ds = new Set(f.map((x) => x[1]));
        return ds.size === 4 && f.filter((x) => x[0] === 1).length <= 1 && v[0] - v[1] > 0.02 && v[0] - v[3] < 0.45 && v[1] - v[2] > 0.005 && v[2] - v[3] > 0.005 && f.reduce((m, x) => lcm(m, x[1]), 1) <= 120;
      });
      const m = f.reduce((x, y) => lcm(x, y[1]), 1), s = [...f].sort((a, b) => b[0] / b[1] - a[0] / a[1]), t = (x: number[]) => `${x[0]}/${x[1]}`;
      return q("H", `다음 중 가장 큰 분수는 무엇인가요?\n\n${f.map(t).join(", ")}`, t(s[0]), s.slice(1).map(t), `분모를 ${m}으로 통분하면 ${f.map((x) => `${(x[0] * m) / x[1]}/${m}`).join(", ")}이에요. 분자가 가장 큰 ${t(s[0])}${iga(s[0][0])} 가장 큽니다.`);
    },
    (r) => {
      const [n, d] = until(r, (r) => proper(r, 3, 9), ([n]) => n > 1), k = int(r, 3, 7), sum = (n + d) * k;
      return q("H", `분모와 분자의 합이 ${sum}이고, 기약분수로 나타내면 ${n}/${d}${iga(n)} 되는 분수가 있습니다. 이 분수는 무엇인가요?`, `${n * k}/${d * k}`, [`${n * (k - 1)}/${d * (k - 1)}`, `${n * (k + 1)}/${d * (k + 1)}`, `${n * k + 1}/${d * k - 1}`], `${n}/${d}의 분모와 분자의 합은 ${n + d}예요. ${sum} ÷ ${n + d} = ${k}이므로 분모와 분자에 각각 ${k}를 곱한 ${n * k}/${d * k}입니다.`.replace(`${n + d}예요`, `${n + d}이에요`));
    },
    (r) => {
      const [n, d] = pick(r, [[3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [1, 2]]), v = (n / d) * 100;
      const w = pick(r, [5, 10, 15].filter((x) => v + x < 100)), up = r() < 0.5, o = up ? v + w : v - w, D = String(o / 100), V = String(v / 100);
      return q("H", `${n}/${d}${gwa(n)} ${D} 중에서 더 큰 수는 무엇인가요?`, up ? D : `${n}/${d}`, [up ? `${n}/${d}` : D, "두 수의 크기가 같다", `${n}.${d}`], `분수를 소수로 나타내면 ${n}/${d} = ${V}이에요. ${V}, ${D} 중에서 ${up ? D : V}이 더 크므로 답은 ${up ? D : `${n}/${d}`}입니다.`);
    },
  ],
};

// ── 5. 분수의 덧셈과 뺄셈 ─────────────────────────────────
type F4 = [number, number, number, number];
const two = (r: Rng, ok: (a: number, b: number, c: number, d: number, m: number) => boolean): F4 =>
  until(r, (r) => [...proper(r, 2, 12), ...proper(r, 2, 12)] as F4, ([a, b, c, d]) => b !== d && lcm(b, d) <= 36 && ok(a, b, c, d, lcm(b, d)));
const mix = (w: number, n: number, d: number) => `${w}${gwa(w)} ${n}/${d}`;
const u5: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b + c / d < 1), m = lcm(b, d), s = (a * m) / b + (c * m) / d;
      return q("E", `${a}/${b} + ${c}/${d}를 계산하여 기약분수로 나타내면 무엇인가요?`, low(s, m), [`${a + c}/${b + d}`, low(s + 1, m), low(s - 1, m), low(s + 2, m)], `통분하여 더해요. ${(a * m) / b}/${m} + ${(c * m) / d}/${m} = ${s}/${m}${gcd(s, m) > 1 ? `이고 약분하면 ${low(s, m)}` : ""}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b - c / d > 0.05), m = lcm(b, d), s = (a * m) / b - (c * m) / d;
      const bad = b > d && a > c ? `${a - c}/${b - d}` : low(s + 2, m);
      return q("E", `${a}/${b} - ${c}/${d}를 계산하여 기약분수로 나타내면 무엇인가요?`, low(s, m), [bad, low(s + 1, m), low(s + 3, m), low(s + 4, m)], `통분하여 빼요. ${(a * m) / b}/${m} - ${(c * m) / d}/${m} = ${s}/${m}${gcd(s, m) > 1 ? `이고 약분하면 ${low(s, m)}` : ""}입니다.`);
    },
  ],
  M: [
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b + c / d > 1.02), m = lcm(b, d), s = (a * m) / b + (c * m) / d;
      return q("M", `${a}/${b} + ${c}/${d}를 계산하여 대분수로 나타내면 무엇인가요?`, low(s, m), [low(s - m, m), low(s + 1, m), low(s + m, m), low(s + 2, m)], `통분하여 더해요. ${(a * m) / b}/${m} + ${(c * m) / d}/${m} = ${s}/${m}이고, 대분수로 나타내면 ${low(s, m)}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b + c / d < 1), m = lcm(b, d), x = int(r, 1, 4), y = int(r, 1, 4), s = (a * m) / b + (c * m) / d, t = (x + y) * m + s;
      return q("M", `${mix(x, a, b)} + ${mix(y, c, d)}의 계산 결과는 무엇인가요?`, low(t, m), [mix(x + y, a + c, b + d), low(t + m, m), low(t + 1, m), low(t - m, m)], `자연수끼리, 분수끼리 더해요. ${x} + ${y} = ${x + y}이고 ${(a * m) / b}/${m} + ${(c * m) / d}/${m} = ${s}/${m}이므로 ${low(t, m)}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b + c / d < 1 && a / b !== c / d), m = lcm(b, d), s = (a * m) / b + (c * m) / d;
      const n = pick(r, NAMES);
      return q("M", `${nameGa(n)} 우유를 오전에 ${a}/${b}L, 오후에 ${c}/${d}L 마셨습니다. 하루 동안 마신 우유는 모두 몇 L인가요?`, `${low(s, m)}L`, [`${a + c}/${b + d}L`, `${low(s + 1, m)}L`, `${low(Math.abs((a * m) / b - (c * m) / d), m)}L`, `${low(s - 1, m)}L`], `두 양을 더해요. ${(a * m) / b}/${m} + ${(c * m) / d}/${m} = ${s}/${m}${gcd(s, m) > 1 ? `이고 약분하면 ${low(s, m)}` : ""}이므로 ${low(s, m)}L입니다.`);
    },
  ],
  H: [
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => c / d - a / b > 0.05), m = lcm(b, d), x = int(r, 3, 7), y = int(r, 1, x - 2);
      const p = (a * m) / b, s = (c * m) / d, t = x * m + p - (y * m + s);
      return q("H", `${mix(x, a, b)} - ${mix(y, c, d)}의 계산 결과는 무엇인가요?`, low(t, m), [low(t + m, m), low((x - y) * m + s - p, m), low(t + 1, m), low(t - 1, m)], `분수 부분끼리 뺄 수 없으면 자연수에서 1을 받아내려요. ${mix(x, p, m)} = ${mix(x - 1, p + m, m)}이므로 ${mix(x - 1, p + m, m)} - ${mix(y, s, m)} = ${low(t, m)}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b > c / d + 0.05), m = lcm(b, d), p = (a * m) / b, s = (c * m) / d;
      return q("H", `어떤 수에 ${c}/${d}를 더했더니 ${a}/${b}${iga(a)} 되었습니다. 어떤 수를 기약분수로 나타내면 무엇인가요?`, low(p - s, m), [low(p + s, m), low(p - s + 1, m), low(p - s + 2, m), low(p - s + 3, m)], `어떤 수는 ${a}/${b} - ${c}/${d}로 구해요. ${p}/${m} - ${s}/${m} = ${p - s}/${m}${gcd(p - s, m) > 1 ? `이고 약분하면 ${low(p - s, m)}` : ""}입니다.`);
    },
    (r) => {
      const [a, b, c, d] = two(r, (a, b, c, d) => a / b + c / d < 0.95), m = lcm(b, d), used = (a * m) / b + (c * m) / d;
      return q("H", `색 테이프 1m 중에서 ${a}/${b}m는 선물 포장에, ${c}/${d}m는 카드 만들기에 사용했습니다. 남은 색 테이프는 몇 m인가요?`, `${low(m - used, m)}m`, [`${low(used, m)}m`, `${low(m - (a * m) / b, m)}m`, `${low(m - used + 1, m)}m`, `${low(m - used + 2, m)}m`, `${low(m - used + 3, m)}m`, `${low(m - used + 4, m)}m`], `사용한 길이는 ${(a * m) / b}/${m} + ${(c * m) / d}/${m} = ${used}/${m}(m)예요. 1 - ${used}/${m} = ${m - used}/${m}${gcd(used, m) > 1 ? `이고 약분하면 ${low(m - used, m)}` : ""}이므로 ${low(m - used, m)}m입니다.`);
    },
  ],
};

// ── 6. 다각형의 둘레와 넓이 ───────────────────────────────
const u6: Record<Level, ((r: Rng) => Item)[]> = {
  E: [
    (r) => {
      const [n, k] = pick(r, [["오", 5], ["육", 6], ["팔", 8]] as [string, number][]), a = int(r, 4, 12);
      return q("E", `한 변의 길이가 ${a}cm인 정${n}각형의 둘레는 몇 cm인가요?`, `${a * k}cm`, [`${a + k}cm`, `${a * (k - 1)}cm`, `${a * (k + 1)}cm`], `정${n}각형은 변 ${k}개의 길이가 모두 같아요. ${a} × ${k} = ${a * k}이므로 ${a * k}cm입니다.`);
    },
    (r) => {
      const [a, b] = until(r, (r) => [int(r, 6, 15), int(r, 3, 12)], ([a, b]) => a > b);
      return q("E", `가로가 ${a}cm, 세로가 ${b}cm인 직사각형의 넓이는 몇 cm²인가요?`, `${a * b}cm²`, [`${(a + b) * 2}cm²`, `${a + b}cm²`, `${a * b + a}cm²`], `직사각형의 넓이는 (가로) × (세로)예요. ${a} × ${b} = ${a * b}이므로 ${a * b}cm²입니다.`);
    },
    (r) => {
      const a = int(r, 5, 15);
      return q("E", `한 변의 길이가 ${a}cm인 정사각형의 넓이는 몇 cm²인가요?`, `${a * a}cm²`, [`${a * 4}cm²`, `${a * 2}cm²`, `${a * (a + 1)}cm²`], `정사각형의 넓이는 (한 변) × (한 변)이에요. ${a} × ${a} = ${a * a}이므로 ${a * a}cm²입니다.`);
    },
  ],
  M: [
    (r) => {
      const [a, h] = until(r, (r) => [int(r, 6, 14), int(r, 4, 11)], ([a, h]) => a !== h);
      return q("M", `밑변의 길이가 ${a}cm, 높이가 ${h}cm인 평행사변형의 넓이는 몇 cm²인가요?`, `${a * h}cm²`, [`${(a * h) % 2 ? a * h + a : (a * h) / 2}cm²`, `${(a + h) * 2}cm²`, `${a + h}cm²`], `평행사변형의 넓이는 (밑변의 길이) × (높이)예요. ${a} × ${h} = ${a * h}이므로 ${a * h}cm²입니다.`);
    },
    (r) => {
      const [a, h] = until(r, (r) => [int(r, 6, 16), int(r, 4, 12)], ([a, h]) => a !== h && (a * h) % 2 === 0), v = (a * h) / 2;
      return q("M", `밑변의 길이가 ${a}cm, 높이가 ${h}cm인 삼각형의 넓이는 몇 cm²인가요?`, `${v}cm²`, [`${a * h}cm²`, `${a + h}cm²`, `${v + a}cm²`], `삼각형의 넓이는 (밑변의 길이) × (높이) ÷ 2예요. ${a} × ${h} ÷ 2 = ${v}이므로 ${v}cm²입니다.`);
    },
    (r) => {
      const [a, b] = until(r, (r) => [int(r, 8, 16), int(r, 6, 14)], ([a, b]) => a > b && (a * b) % 2 === 0), v = (a * b) / 2;
      return q("M", `두 대각선의 길이가 각각 ${a}cm, ${b}cm인 마름모의 넓이는 몇 cm²인가요?`, `${v}cm²`, [`${a * b}cm²`, `${a + b}cm²`, `${(a + b) * 2}cm²`], `마름모의 넓이는 (한 대각선) × (다른 대각선) ÷ 2예요. ${a} × ${b} ÷ 2 = ${v}이므로 ${v}cm²입니다.`);
    },
    (r) => {
      const n = int(r, 3, 9);
      return q("M", `${n}m²는 몇 cm²인가요?`, `${n * 10000}cm²`, [`${n * 100}cm²`, `${n * 1000}cm²`, `${n * 100000}cm²`], `1m²는 한 변이 100cm인 정사각형의 넓이이므로 10000cm²예요. 그래서 ${n}m²는 ${n * 10000}cm²입니다.`);
    },
  ],
  H: [
    (r) => {
      const [a, b, h] = until(r, (r) => [int(r, 4, 9), int(r, 8, 15), int(r, 4, 10)], ([a, b, h]) => b - a >= 3 && ((a + b) * h) % 2 === 0), v = ((a + b) * h) / 2;
      return q("H", `윗변의 길이가 ${a}cm, 아랫변의 길이가 ${b}cm, 높이가 ${h}cm인 사다리꼴의 넓이는 몇 cm²인가요?`, `${v}cm²`, [`${(a + b) * h}cm²`, `${b * h}cm²`, `${a + b + h}cm²`], `사다리꼴의 넓이는 (윗변 + 아랫변) × (높이) ÷ 2예요. (${a} + ${b}) × ${h} ÷ 2 = ${v}이므로 ${v}cm²입니다.`);
    },
    (r) => {
      const [a, h] = until(r, (r) => [int(r, 6, 14), int(r, 4, 12)], ([a, h]) => a !== h && (a * h) % 2 === 0), v = (a * h) / 2;
      return q("H", `넓이가 ${v}cm²이고 밑변의 길이가 ${a}cm인 삼각형이 있습니다. 이 삼각형의 높이는 몇 cm인가요?`, `${h}cm`, [`${h % 2 ? h + 3 : h / 2}cm`, `${h * 2}cm`, `${h + 1}cm`], `삼각형의 넓이에 2를 곱하면 (밑변의 길이) × (높이)예요. ${v} × 2 ÷ ${a} = ${h}이므로 ${h}cm입니다.`);
    },
    (r) => {
      const [a, b] = until(r, (r) => [int(r, 7, 14), int(r, 4, 10)], ([a, b]) => a > b), p = (a + b) * 2;
      return q("H", `둘레가 ${p}cm이고 가로가 ${a}cm인 직사각형이 있습니다. 이 직사각형의 넓이는 몇 cm²인가요?`, `${a * b}cm²`, [`${a * (p - a)}cm²`, `${a * (p - 2 * a)}cm²`, `${p * a}cm²`, `${a * b + a}cm²`], `가로와 세로의 합은 ${p} ÷ 2 = ${a + b}(cm)이므로 세로는 ${b}cm예요. ${a} × ${b} = ${a * b}이므로 ${a * b}cm²입니다.`);
    },
  ],
};

const UNITS: Record<string, UnitDef> = { "1-1": { tpl: u1, fixed: u1Fixed }, "1-2": { tpl: u2, fixed: u2Fixed }, "1-3": { tpl: u3 }, "1-4": { tpl: u4 }, "1-5": { tpl: u5 }, "1-6": { tpl: u6 } };
const data = Object.fromEntries(Object.entries(UNITS).map(([k, def]) => [k, buildUnit(5, k, def)]));
writeFileSync(join(__dirname, "..", "src", "data", "practice", "수학-5.json"), JSON.stringify(data, null, 1) + "\n", "utf8");
console.log(`[generate-practice-math-5] ${Object.entries(data).map(([k, v]) => `${k}: ${v.length}`).join(", ")}`);
