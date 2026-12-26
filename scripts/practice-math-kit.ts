// 공개 연습용 수학 문항 생성기의 공통 도우미 (3·4학년, 5학년 생성기가 함께 쓴다)
import { fixNumberJosa } from "./number-josa";

export type Level = "E" | "M" | "H";
export type Item = { s: string; a: string; d: string[]; e: string; l: Level };
export type Rng = () => number;
export type Tpl = (r: Rng) => Item;

// ── 공통 도우미 ─────────────────────────────────────────────

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = <T,>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];

/** 정답 a 와 다른, 서로 다른 오답 3개를 후보에서 고른다 (모자라면 오류 — 템플릿을 고쳐야 함) */
export function q(l: Level, s: string, a: string | number, cands: (string | number)[], e: string): Item {
  const ans = String(a);
  const d: string[] = [];
  // 후보가 겹쳐 모자랄 때를 대비해, 정답이 '단위가 붙은 자연수 하나'이면 이웃 수를 예비 후보로 둔다
  const m = ans.match(/^(\D*)(\d+)(\D*)$/);
  const spare = m ? [1, 10, 2, -1, 5].map((k) => `${m[1]}${Number(m[2]) + k}${m[3]}`) : [];
  for (const c of [...cands.map(String), ...spare]) {
    if (c === ans || d.includes(c) || c.trim() === "" || /^-|NaN|undefined|Infinity/.test(c)) continue;
    d.push(c);
    if (d.length === 3) break;
  }
  if (d.length < 3) throw new Error(`오답 부족: ${s} / ${ans} / ${cands.join(",")}`);
  return { s, a: ans, d, e, l };
}

// 받침 판별 (숫자를 한국어로 읽었을 때 마지막 소리)
export const DIGIT_BATCHIM = [true, true, false, true, false, false, true, true, true, false]; // 영 일 이 삼 사 오 육 칠 팔 구
export function hasBatchim(n: number): boolean {
  if (n % 10 !== 0) return DIGIT_BATCHIM[n % 10];
  return true; // 십·백·천·만·억 은 모두 받침 있음
}
export const gwa = (n: number) => (hasBatchim(n) ? "과" : "와");
export const eul = (n: number) => (hasBatchim(n) ? "을" : "를");
export const eun = (n: number) => (hasBatchim(n) ? "은" : "는");
export const iga = (n: number) => (hasBatchim(n) ? "이" : "가");

/** 분수 표기: 진분수 n/d, 대분수 "w와 n/d", 자연수 */
export function frac(num: number, den: number): string {
  const w = Math.floor(num / den);
  const r = num % den;
  if (r === 0) return String(w);
  if (w === 0) return `${r}/${den}`;
  return `${w}${gwa(w)} ${r}/${den}`;
}
/** 1억 이상 큰 수를 "3억 2500만 40" 처럼 */
export function bigKo(n: number): string {
  const jo = Math.floor(n / 1e12);
  const eok = Math.floor((n % 1e12) / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  const rest = n % 1e4;
  return [jo && `${jo}조`, eok && `${eok}억`, man && `${man}만`, rest && `${rest}`].filter(Boolean).join(" ") || "0";
}
export const dec = (hundredths: number) => {
  // 0.01 단위 정수 → 소수 문자열 (끝의 0 제거)
  const s = (hundredths / 100).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return s;
};
/** 이름 + 주제 조사: 받침 있는 이름은 "도윤이는", 없는 이름은 "지호는" */
export const nameNeun = (name: string) => ((name.charCodeAt(name.length - 1) - 0xac00) % 28 !== 0 ? `${name}이는` : `${name}는`);
export const NAMES = ["민준", "서연", "지호", "하윤", "도윤", "서아", "예준", "지유", "시우", "하은", "주원", "수아", "건우", "윤서"];

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** 기약분수(대분수) */
export const low = (n: number, d: number) => frac(n / gcd(n, d), d / gcd(n, d));
/** 조건에 맞는 수가 나올 때까지 다시 뽑는다 */
export function until<T>(r: Rng, make: (r: Rng) => T, ok: (v: T) => boolean): T {
  for (let i = 0; i < 5000; i++) {
    const v = make(r);
    if (ok(v)) return v;
  }
  throw new Error("조건에 맞는 수를 찾지 못함");
}
/** 이름 뒤 주어 조사: 도윤이가 / 지호가 */
export const nameGa = (n: string) => ((n.charCodeAt(n.length - 1) - 0xac00) % 28 ? `${n}이가` : `${n}가`);
/** 이름 + 네/의 앞: 도윤이의 / 지호의 */
export const nameUi = (n: string) => ((n.charCodeAt(n.length - 1) - 0xac00) % 28 ? `${n}이의` : `${n}의`);
export const shuffled = <T,>(r: Rng, arr: readonly T[]): T[] => arr.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

/** 같은 틀이 다시 쓰일 때 다른 상황이 나오도록 차례로 돌려 준다 */
export const turns = <T,>(...list: T[]) => { let i = 0; return () => list[i++ % list.length]; };
/** n ÷ 10^s 를 소수로 (끝의 0 은 쓰지 않는다) */
export const D = (n: number, s: number) => (s ? (n / 10 ** s).toFixed(s).replace(/\.?0+$/, "") : String(n));
/** 기약인 진분수 */
export const proper = (r: Rng, lo: number, hi: number) => until(r, (r) => { const d = int(r, lo, hi); return [int(r, 1, d - 1), d]; }, ([n, d]) => gcd(n, d) === 1);
/** 약분하기 전 분수가 기약분수와 다르면 약분 과정을 덧붙인다 */
export const step = (n: number, d: number) => (low(n, d) === `${n}/${d}` ? "" : ` = ${low(n, d)}`);

export type UnitDef = { tpl: Record<Level, Tpl[]>; fixed?: Item[]; extra?: Item[] };
export const TARGET: Record<Level, number> = { E: 6, M: 7, H: 7 };

export function buildUnit(grade: number, key: string, def: UnitDef): Item[] {
  const rng = mulberry32(grade * 1000 + key.charCodeAt(0) * 37 + key.charCodeAt(2) * 101);
  const out: Item[] = [];
  const stems = new Set<string>();
  for (const it of def.fixed ?? []) {
    stems.add(it.s);
    out.push(it);
  }
  for (const lv of ["E", "M", "H"] as const) {
    const tpls = def.tpl[lv];
    let have = out.filter((x) => x.l === lv).length;
    if (tpls.length === 0) continue;
    for (let tries = 0; have < TARGET[lv] && tries < 600; tries++) {
      const it = tpls[tries % tpls.length](rng);
      if (stems.has(it.s)) continue;
      stems.add(it.s);
      out.push(it);
      have++;
    }
  }
  out.push(...(def.extra ?? []));
  const order = { E: 0, M: 1, H: 2 };
  return out
    .sort((a, b) => order[a.l] - order[b.l])
    .map((x) => ({ ...x, s: fixNumberJosa(x.s), e: fixNumberJosa(x.e) }));
}
