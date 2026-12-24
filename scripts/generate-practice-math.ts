/**
 * 공개 연습용 수학 문항 생성기 (3~4학년, 2022 개정 단원) — AI·DB 사용 안 함
 *
 * 계산 문항은 정답을 코드로 직접 계산하고, 오답은 학생들이 자주 하는 실수(받아올림 누락, 자릿값 착각,
 * 단위 변환 실수 등)로 만든다. 개념 문항은 사람이 쓴 고정 문항을 함께 넣는다.
 * 같은 시드로 항상 같은 결과가 나오므로, 다시 실행해도 파일이 바뀌지 않는다.
 *
 * 실행: npx tsx scripts/generate-practice-math.ts   → src/data/practice/수학-3.json, 수학-4.json
 * 검증: npm run verify:practice-bank
 */
import { writeFileSync } from "fs";
import { join } from "path";
import { CURRICULUM } from "../src/lib/curriculum";
import { fixNumberJosa } from "./number-josa";

type Level = "E" | "M" | "H";
type Item = { s: string; a: string; d: string[]; e: string; l: Level };
type Rng = () => number;
type Tpl = (r: Rng) => Item;

// ── 공통 도우미 ─────────────────────────────────────────────

function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];

/** 정답 a 와 다른, 서로 다른 오답 3개를 후보에서 고른다 (모자라면 오류 — 템플릿을 고쳐야 함) */
function q(l: Level, s: string, a: string | number, cands: (string | number)[], e: string): Item {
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
const DIGIT_BATCHIM = [true, true, false, true, false, false, true, true, true, false]; // 영 일 이 삼 사 오 육 칠 팔 구
function hasBatchim(n: number): boolean {
  if (n % 10 !== 0) return DIGIT_BATCHIM[n % 10];
  return true; // 십·백·천·만·억 은 모두 받침 있음
}
const gwa = (n: number) => (hasBatchim(n) ? "과" : "와");
const eul = (n: number) => (hasBatchim(n) ? "을" : "를");
const eun = (n: number) => (hasBatchim(n) ? "은" : "는");
const iga = (n: number) => (hasBatchim(n) ? "이" : "가");

/** 분수 표기: 진분수 n/d, 대분수 "w와 n/d", 자연수 */
function frac(num: number, den: number): string {
  const w = Math.floor(num / den);
  const r = num % den;
  if (r === 0) return String(w);
  if (w === 0) return `${r}/${den}`;
  return `${w}${gwa(w)} ${r}/${den}`;
}
/** 1억 이상 큰 수를 "3억 2500만 40" 처럼 */
function bigKo(n: number): string {
  const jo = Math.floor(n / 1e12);
  const eok = Math.floor((n % 1e12) / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  const rest = n % 1e4;
  return [jo && `${jo}조`, eok && `${eok}억`, man && `${man}만`, rest && `${rest}`].filter(Boolean).join(" ") || "0";
}
const dec = (hundredths: number) => {
  // 0.01 단위 정수 → 소수 문자열 (끝의 0 제거)
  const s = (hundredths / 100).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return s;
};
/** 이름 + 주제 조사: 받침 있는 이름은 "도윤이는", 없는 이름은 "지호는" */
const nameNeun = (name: string) => ((name.charCodeAt(name.length - 1) - 0xac00) % 28 !== 0 ? `${name}이는` : `${name}는`);
const NAMES = ["민준", "서연", "지호", "하윤", "도윤", "서아", "예준", "지유", "시우", "하은", "주원", "수아", "건우", "윤서"];

// ══════════════════════════════════════════════════════════
// 3학년 1학기
// ══════════════════════════════════════════════════════════

const g3t1u1: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 120, 480), b = int(r, 110, 450);
      const s = a + b;
      return q("E", `${a} + ${b} = □`, s, [s - 10, s + 10, s + 100, s - 100], `일의 자리부터 차례로 더해요. ${a} + ${b} = ${s}입니다.`);
    },
    (r) => {
      const a = int(r, 560, 980), b = int(r, 120, a - 100);
      const s = a - b;
      return q("E", `${a} - ${b} = □`, s, [s + 10, s - 10, s + 100, s + 1], `같은 자리끼리 빼요. 빼지 못하면 윗자리에서 10을 받아내려요. ${a} - ${b} = ${s}입니다.`);
    },
  ],
  M: [
    (r) => {
      const n = pick(r, NAMES);
      const a = int(r, 230, 560), b = int(r, 160, 390);
      const s = a + b;
      return q("M", `${n}네 학교 3학년 학생은 ${a}명이고 4학년 학생은 ${b}명입니다. 3학년과 4학년 학생은 모두 몇 명인가요?`, `${s}명`, [`${s - 10}명`, `${s + 10}명`, `${s - 100}명`, `${a - b > 0 ? a - b : s + 1}명`], `모두 몇 명인지 구하려면 더해요. ${a} + ${b} = ${s}이므로 ${s}명입니다.`);
    },
    (r) => {
      const a = int(r, 610, 950), b = int(r, 270, 580);
      const s = a - b;
      return q("M", `줄넘기를 형은 ${a}번, 동생은 ${b}번 했습니다. 형은 동생보다 몇 번 더 했나요?`, `${s}번`, [`${s + 10}번`, `${s - 10}번`, `${a + b > 999 ? s + 100 : a + b}번`, `${s + 100}번`], `더 한 횟수는 큰 수에서 작은 수를 빼요. ${a} - ${b} = ${s}이므로 ${s}번입니다.`);
    },
    (r) => {
      const a = int(r, 302, 809), b = int(r, 128, 299);
      const s = a - b;
      return q("M", `${a} - ${b}의 값은 얼마인가요?`, s, [s + 10, s + 100, s - 10, s + 110], `일의 자리, 십의 자리에서 빼지 못하면 윗자리에서 받아내림해요. ${a} - ${b} = ${s}입니다.`);
    },
  ],
  H: [
    (r) => {
      const b = int(r, 145, 380), c = int(r, 520, 940);
      const x = c - b;
      return q("H", `어떤 수에 ${b}${eul(b)} 더했더니 ${c}${iga(c)} 되었습니다. 어떤 수는 얼마인가요?`, x, [c + b > 999 ? x + 10 : c + b, x + 10, x - 10, x + 100], `어떤 수를 □라 하면 □ + ${b} = ${c}이에요. □ = ${c} - ${b} = ${x}입니다.`);
    },
    (r) => {
      const a = int(r, 420, 690), b = int(r, 130, 260), c = int(r, 110, 240);
      const s = a - b + c;
      return q("H", `도서관에 책이 ${a}권 있었습니다. 오늘 ${b}권을 빌려 가고, ${c}권이 새로 들어왔습니다. 지금 도서관에 있는 책은 몇 권인가요?`, `${s}권`, [`${a - b - c}권`, `${a + b + c > 999 ? s + 10 : a + b + c}권`, `${s + 10}권`, `${s - 10}권`], `빌려 간 책은 빼고 들어온 책은 더해요. ${a} - ${b} = ${a - b}, ${a - b} + ${c} = ${s}이므로 ${s}권입니다.`);
    },
    (r) => {
      const a = int(r, 250, 470), b = int(r, 180, 420);
      const total = a + b;
      const diff = Math.abs(a - b);
      return q("H", `과수원에서 사과를 어제 ${a}개, 오늘 ${b}개 땄습니다. 이틀 동안 딴 사과는 모두 몇 개이고, 그중 ${a > b ? "어제" : "오늘"} 딴 사과는 다른 날보다 몇 개 더 많은가요?`, `${total}개, ${diff}개`, [`${total}개, ${diff + 10}개`, `${total - 10}개, ${diff}개`, `${total + 100}개, ${diff}개`, `${total}개, ${diff + 100}개`], `모두: ${a} + ${b} = ${total}(개). 차이: ${Math.max(a, b)} - ${Math.min(a, b)} = ${diff}(개). 그래서 ${total}개, ${diff}개입니다.`);
    },
  ],
};

const g3t1u2Fixed: Item[] = [
  { l: "E", s: "두 점을 곧게 이은 선을 무엇이라고 하나요?", a: "선분", d: ["반직선", "직선", "곡선"], e: "두 점을 곧게 이은 선은 선분이에요. 한쪽으로 끝없이 늘인 것은 반직선, 양쪽으로 끝없이 늘인 것은 직선입니다." },
  { l: "E", s: "한 점에서 시작하여 한쪽으로 끝없이 늘인 곧은 선을 무엇이라고 하나요?", a: "반직선", d: ["선분", "직선", "꼭짓점"], e: "시작점이 있고 한쪽으로만 끝없이 늘어나는 곧은 선은 반직선이에요." },
  { l: "E", s: "직사각형에는 직각이 몇 개 있나요?", a: "4개", d: ["2개", "3개", "1개"], e: "직사각형은 네 각이 모두 직각인 사각형이라서 직각이 4개 있어요." },
  { l: "M", s: "다음 중 직각삼각형에 대한 설명으로 옳은 것은 무엇인가요?", a: "한 각이 직각인 삼각형이다.", d: ["세 각이 모두 직각인 삼각형이다.", "직각이 두 개 있는 삼각형이다.", "세 변의 길이가 모두 같은 삼각형이다."], e: "직각삼각형은 한 각이 직각인 삼각형이에요. 삼각형에는 직각이 두 개 이상 있을 수 없어요." },
  { l: "M", s: "다음 중 정사각형에 대한 설명으로 옳지 않은 것은 무엇인가요?", a: "네 변의 길이가 모두 다르다.", d: ["네 각이 모두 직각이다.", "네 변의 길이가 모두 같다.", "직사각형이라고도 할 수 있다."], e: "정사각형은 네 각이 모두 직각이고 네 변의 길이가 모두 같아요. 네 각이 직각이므로 직사각형이라고도 할 수 있어요." },
  { l: "M", s: "각에 대한 설명으로 옳은 것은 무엇인가요?", a: "한 점에서 그은 두 반직선으로 이루어진 도형이다.", d: ["두 점을 곧게 이은 선이다.", "양쪽으로 끝없이 늘인 곧은 선이다.", "굽은 선으로만 이루어진 도형이다."], e: "각은 한 점에서 그은 두 반직선으로 이루어진 도형이에요. 그 점을 각의 꼭짓점, 두 반직선을 각의 변이라고 해요." },
  { l: "H", s: "다음 중 직사각형이라고 할 수 있지만 정사각형이라고 할 수 없는 것은 무엇인가요?", a: "가로 6cm, 세로 4cm이고 네 각이 모두 직각인 사각형", d: ["네 변이 모두 5cm이고 네 각이 모두 직각인 사각형", "네 변이 모두 3cm이고 네 각이 모두 직각인 사각형", "가로와 세로가 모두 7cm이고 네 각이 모두 직각인 사각형"], e: "네 각이 모두 직각이면 직사각형이에요. 그중 네 변의 길이가 모두 같으면 정사각형이에요. 가로 6cm, 세로 4cm인 사각형은 네 변이 같지 않아서 정사각형이 아니에요." },
  { l: "H", s: "시계의 긴바늘과 짧은바늘이 이루는 작은 쪽의 각이 직각인 시각은 언제인가요?", a: "3시", d: ["2시", "5시", "6시"], e: "3시에는 긴바늘이 12, 짧은바늘이 3을 가리켜서 두 바늘이 직각을 이뤄요. 6시는 일직선, 2시와 5시는 직각이 아니에요." },
];
const g3t1u2: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 3, 12);
      return q("E", `정사각형의 한 변의 길이가 ${a}cm입니다. 이 정사각형의 다른 한 변의 길이는 몇 cm인가요?`, `${a}cm`, [`${a + 1}cm`, `${a * 2}cm`, `${a * 4}cm`], `정사각형은 네 변의 길이가 모두 같아요. 그래서 다른 변도 ${a}cm입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 3, 15);
      return q("M", `한 변의 길이가 ${a}cm인 정사각형의 네 변의 길이를 모두 더하면 몇 cm인가요?`, `${a * 4}cm`, [`${a * 2}cm`, `${a * 3}cm`, `${a + 4}cm`], `정사각형의 네 변은 길이가 같아요. ${a} + ${a} + ${a} + ${a} = ${a * 4}이므로 ${a * 4}cm입니다.`);
    },
  ],
  H: [
    (r) => {
      const w = int(r, 5, 14), h = int(r, 2, w - 1);
      const s = (w + h) * 2;
      return q("H", `가로가 ${w}cm, 세로가 ${h}cm인 직사각형의 네 변의 길이를 모두 더하면 몇 cm인가요?`, `${s}cm`, [`${w + h}cm`, `${w * h}cm`, `${s + 2}cm`, `${w * 2 + h}cm`], `직사각형은 마주 보는 변의 길이가 같아요. ${w} + ${h} + ${w} + ${h} = ${s}이므로 ${s}cm입니다.`);
    },
    (r) => {
      const n = int(r, 2, 4);
      return q("H", `크기가 같은 정사각형 ${n}개를 겹치지 않게 한 줄로 이어 붙여 직사각형을 만들었습니다. 만든 직사각형의 직각은 몇 개인가요?`, "4개", [`${n * 4}개`, "2개", "6개", "8개"], `정사각형을 몇 개 이어 붙였든, 완성된 도형은 하나의 직사각형이에요. 직사각형의 직각은 꼭짓점 4개에 하나씩, 모두 4개입니다.`);
    },
  ],
};

const g3t1u3: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const b = int(r, 2, 9), c = int(r, 2, 9), a = b * c;
      return q("E", `${a} ÷ ${b} = □`, c, [c + 1, c - 1, b, a - b], `${b}단 곱셈구구에서 ${b} × ${c} = ${a}이므로 ${a} ÷ ${b} = ${c}입니다.`);
    },
    (r) => {
      const b = int(r, 2, 9), c = int(r, 2, 9), a = b * c;
      return q("E", `곱셈식 ${b} × ${c} = ${a}${eul(a)} 나눗셈식으로 바르게 나타낸 것은 무엇인가요?`, `${a} ÷ ${b} = ${c}`, [`${a} ÷ ${c} = ${c}`, `${b} ÷ ${a} = ${c}`, `${a} ÷ ${b} = ${b}`, `${c} ÷ ${b} = ${a}`], `곱셈식 ${b} × ${c} = ${a}에서 곱 ${a}${eul(a)} ${b}로 나누면 ${c}${iga(c)} 돼요. 그래서 ${a} ÷ ${b} = ${c}입니다.`);
    },
  ],
  M: [
    (r) => {
      const b = int(r, 3, 9), c = int(r, 3, 9), a = b * c;
      return q("M", `사탕 ${a}개를 ${b}명에게 똑같이 나누어 주려고 합니다. 한 명에게 몇 개씩 줄 수 있나요?`, `${c}개`, [`${c + 1}개`, `${c - 1}개`, `${a - b}개`, `${b}개`], `똑같이 나누어 주므로 나눗셈을 해요. ${a} ÷ ${b} = ${c}이므로 한 명에게 ${c}개씩 줄 수 있어요.`);
    },
    (r) => {
      const b = int(r, 3, 9), c = int(r, 3, 9), a = b * c;
      return q("M", `구슬 ${a}개를 한 봉지에 ${b}개씩 담으면 봉지는 몇 개가 필요한가요?`, `${c}개`, [`${c + 1}개`, `${c - 1}개`, `${a + b}개`, `${b}개`], `${a}에서 ${b}씩 덜어 내는 횟수를 구해요. ${a} ÷ ${b} = ${c}이므로 ${c}개가 필요해요.`);
    },
  ],
  H: [
    (r) => {
      const b = int(r, 3, 9), c = int(r, 3, 9), a = b * c;
      return q("H", `어떤 수를 ${b}로 나누었더니 몫이 ${c}${iga(c)} 되었습니다. 어떤 수는 얼마인가요? (나머지는 없습니다)`, a, [a + b, a - b, b + c, a + c], `어떤 수 ÷ ${b} = ${c}이면 어떤 수 = ${b} × ${c} = ${a}입니다.`);
    },
    (r) => {
      const per = int(r, 3, 6), boxes = int(r, 2, 4), people = int(r, 2, 6);
      const total = per * boxes * people;
      const each = per * boxes;
      return q("H", `한 상자에 ${per * people}개씩 들어 있는 귤이 ${boxes}상자 있습니다. 이 귤을 ${people}명이 똑같이 나누어 가지면 한 명이 몇 개씩 가지게 되나요?`, `${each}개`, [`${each + people}개`, `${per}개`, `${total}개`, `${each - 1}개`], `귤은 모두 ${per * people} × ${boxes} = ${total}(개)예요. ${total} ÷ ${people} = ${each}이므로 한 명이 ${each}개씩 가져요.`);
    },
  ],
};

const g3t1u4: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 11, 34), b = int(r, 2, 3);
      const s = a * b;
      return q("E", `${a} × ${b} = □`, s, [s + 10, s - 1, a + b, s + b], `${a}${eul(a)} ${b}번 더한 것과 같아요. ${a} × ${b} = ${s}입니다.`);
    },
    (r) => {
      const t = int(r, 2, 4) * 10, b = int(r, 2, 3);
      return q("E", `${t} × ${b} = □`, t * b, [t * b / 10, t * b + 10, t + b, t * b * 10], `${t / 10} × ${b} = ${(t / 10) * b}이고, ${t}${eun(t)} ${t / 10}의 10배이므로 ${t} × ${b} = ${t * b}입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 16, 49), b = int(r, 3, 9);
      const s = a * b;
      const noCarry = (Math.floor(a / 10) * b) * 10 + ((a % 10) * b) % 10;
      return q("M", `${a} × ${b} = □`, s, [noCarry, s + 10, s - 10, s + b], `일의 자리 ${a % 10} × ${b} = ${(a % 10) * b}, 십의 자리 ${Math.floor(a / 10)}0 × ${b} = ${Math.floor(a / 10) * b * 10}. 두 수를 더하면 ${s}입니다. 일의 자리에서 올림한 수를 꼭 더해요.`);
    },
    (r) => {
      const a = int(r, 12, 38), b = int(r, 4, 9);
      const s = a * b;
      return q("M", `한 상자에 색연필이 ${a}자루씩 들어 있습니다. ${b}상자에 들어 있는 색연필은 모두 몇 자루인가요?`, `${s}자루`, [`${s + 10}자루`, `${s - 10}자루`, `${a + b}자루`, `${s + a}자루`], `${a}자루씩 ${b}상자이므로 ${a} × ${b} = ${s}, 모두 ${s}자루입니다.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 13, 29), b = int(r, 3, 6), c = int(r, 4, 9);
      const s = a * b + c;
      return q("H", `한 봉지에 ${a}개씩 들어 있는 사탕이 ${b}봉지 있고, 낱개로 ${c}개가 더 있습니다. 사탕은 모두 몇 개인가요?`, `${s}개`, [`${a * b}개`, `${a * (b + c)}개`, `${s + 10}개`, `${s - 1}개`], `봉지에 든 사탕: ${a} × ${b} = ${a * b}(개). 낱개를 더하면 ${a * b} + ${c} = ${s}(개)입니다.`);
    },
    (r) => {
      const a = int(r, 23, 48), b = int(r, 3, 7), c = int(r, 23, 48), d = int(r, 3, 7);
      if (a * b === c * d) return q("H", `${a} × ${b}${gwa(b)} ${c} × ${d + 1}의 값의 차는 얼마인가요?`, c * (d + 1) - a * b > 0 ? c * (d + 1) - a * b : a * b - c * (d + 1), [a * b, c * (d + 1), a * b + c * (d + 1), 1], `${a} × ${b} = ${a * b}, ${c} × ${d + 1} = ${c * (d + 1)}. 큰 수에서 작은 수를 빼면 ${Math.abs(c * (d + 1) - a * b)}입니다.`);
      const x = a * b, y = c * d, diff = Math.abs(x - y);
      return q("H", `${a} × ${b}${gwa(b)} ${c} × ${d}의 값의 차는 얼마인가요?`, diff, [diff + 10, x + y, diff + 1, Math.max(x, y)], `${a} × ${b} = ${x}, ${c} × ${d} = ${y}. 큰 수에서 작은 수를 빼면 ${Math.max(x, y)} - ${Math.min(x, y)} = ${diff}입니다.`);
    },
  ],
};

const g3t1u5: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const c = int(r, 2, 15), m = int(r, 1, 9);
      const v = c * 10 + m;
      return q("E", `${c}cm ${m}mm는 몇 mm인가요?`, `${v}mm`, [`${c + m}mm`, `${c * 100 + m}mm`, `${c}${m}0mm`, `${v + 10}mm`], `1cm = 10mm이므로 ${c}cm = ${c * 10}mm예요. ${c * 10} + ${m} = ${v}이므로 ${v}mm입니다.`);
    },
    (r) => {
      const k = int(r, 1, 9), m = int(r, 1, 9) * 100 + int(r, 0, 9) * 10;
      const v = k * 1000 + m;
      return q("E", `${k}km ${m}m는 몇 m인가요?`, `${v}m`, [`${k * 100 + m}m`, `${k + m}m`, `${v + 100}m`, `${k * 10000 + m}m`], `1km = 1000m이므로 ${k}km = ${k * 1000}m예요. ${k * 1000} + ${m} = ${v}이므로 ${v}m입니다.`);
    },
    (r) => {
      const mi = int(r, 1, 4), s = int(r, 5, 55);
      const v = mi * 60 + s;
      return q("E", `${mi}분 ${s}초는 몇 초인가요?`, `${v}초`, [`${mi * 100 + s}초`, `${mi + s}초`, `${v + 60}초`, `${v - 60 > 0 ? v - 60 : v + 10}초`], `1분 = 60초이므로 ${mi}분 = ${mi * 60}초예요. ${mi * 60} + ${s} = ${v}이므로 ${v}초입니다.`);
    },
  ],
  M: [
    (r) => {
      const h1 = int(r, 1, 3), m1 = int(r, 30, 55), h2 = int(r, 1, 3), m2 = int(r, 35, 55); // 분의 합이 항상 60 이상(받아올림 문항)
      const tot = (h1 + h2) * 60 + m1 + m2;
      const H = Math.floor(tot / 60), M = tot % 60;
      return q("M", `${h1}시간 ${m1}분 + ${h2}시간 ${m2}분은 몇 시간 몇 분인가요?`, `${H}시간 ${M}분`, [`${h1 + h2}시간 ${m1 + m2 - 60 >= 0 ? m1 + m2 - 60 : m1 + m2}분`, `${h1 + h2}시간 ${m1 + m2}분`, `${H}시간 ${M + 10}분`, `${H + 1}시간 ${M}분`], `분끼리 더하면 ${m1} + ${m2} = ${m1 + m2}분이에요. 60분은 1시간이므로 ${m1 + m2}분 = 1시간 ${m1 + m2 - 60}분. 시간은 ${h1} + ${h2} + 1 = ${H}시간, 답은 ${H}시간 ${M}분입니다.`);
    },
    (r) => {
      const a = int(r, 3, 9), am = int(r, 100, 700), b = int(r, 1, a - 1), bm = int(r, am + 50, 950);
      const tot = a * 1000 + am - (b * 1000 + bm);
      const K = Math.floor(tot / 1000), Mm = tot % 1000;
      return q("M", `${a}km ${am}m - ${b}km ${bm}m는 몇 km 몇 m인가요?`, `${K}km ${Mm}m`, [`${a - b}km ${bm - am}m`, `${K + 1}km ${Mm}m`, `${K}km ${Mm + 100}m`, `${a - b}km ${Mm}m`], `m끼리 뺄 수 없으므로 1km를 1000m로 받아내림해요. ${1000 + am} - ${bm} = ${Mm}m, ${a - 1} - ${b} = ${K}km. 답은 ${K}km ${Mm}m입니다.`);
    },
  ],
  H: [
    (r) => {
      const h = int(r, 8, 11), m = int(r, 10, 50), dh = int(r, 1, 3), dm = int(r, 20, 55);
      const end = h * 60 + m + dh * 60 + dm;
      const pm = end >= 12 * 60;
      const eh = Math.floor(end / 60), em = end % 60;
      const disp = (hh: number, mm: number) => (hh >= 12 ? `오후 ${hh === 12 ? 12 : hh - 12}시 ${mm}분` : `오전 ${hh}시 ${mm}분`);
      return q("H", `오전 ${h}시 ${m}분에 출발하여 ${dh}시간 ${dm}분 동안 기차를 탔습니다. 도착한 시각은 언제인가요?`, disp(eh, em), [disp(eh - 1 >= 0 ? eh - 1 : eh, em), disp(eh, (em + 10) % 60), disp(h + dh, (m + dm) % 60 === em ? (em + 20) % 60 : (m + dm) % 60), disp(eh + 1, em)], `${h}시 ${m}분에서 ${dh}시간이 지나면 ${h + dh}시 ${m}분, 다시 ${dm}분이 지나면 ${m + dm >= 60 ? "60분을 넘어 1시간을 올려서 " : ""}${eh}시 ${em}분이에요. ${pm ? "12시가 넘었으므로 오후" : "오전"}로 나타내면 ${disp(eh, em)}입니다.`);
    },
    (r) => {
      const s1 = int(r, 30, 59), s2 = int(r, 30, 59);
      const m1 = int(r, 1, 3), m2 = int(r, 1, 3);
      const tot = (m1 + m2) * 60 + s1 + s2;
      const M = Math.floor(tot / 60), S = tot % 60;
      return q("H", `${nameNeun(pick(r, NAMES))} 줄넘기를 ${m1}분 ${s1}초 동안 하고, 쉬지 않고 이어서 ${m2}분 ${s2}초 동안 더 했습니다. 줄넘기를 한 시간은 모두 몇 분 몇 초인가요?`, `${M}분 ${S}초`, [`${m1 + m2}분 ${s1 + s2 - 60}초`, `${m1 + m2}분 ${s1 + s2}초`, `${M + 1}분 ${S}초`, `${M}분 ${S + 10}초`], `초끼리 더하면 ${s1} + ${s2} = ${s1 + s2}초 = 1분 ${s1 + s2 - 60}초예요. 분은 ${m1} + ${m2} + 1 = ${M}분이므로 ${M}분 ${S}초입니다.`);
    },
  ],
};

const g3t1u6Fixed: Item[] = [
  { l: "E", s: "전체를 똑같이 4로 나눈 것 중의 1을 분수로 바르게 나타낸 것은 무엇인가요?", a: "1/4", d: ["4/1", "1/3", "3/4"], e: "전체를 똑같이 4로 나눈 것 중의 1은 4분의 1이라 읽고 1/4로 써요." },
  { l: "E", s: "0.1이 7개인 수는 얼마인가요?", a: "0.7", d: ["7", "0.07", "1.7"], e: "0.1이 7개이면 0.7이에요. 영 점 칠이라고 읽어요." },
  { l: "M", s: "다음 중 가장 큰 분수는 무엇인가요?\n\n1/3, 1/5, 1/2, 1/8", a: "1/2", d: ["1/3", "1/5", "1/8"], e: "분자가 1인 단위분수는 분모가 작을수록 커요. 분모 2가 가장 작으므로 1/2이 가장 큽니다." },
  { l: "H", s: "피자 한 판을 똑같이 8조각으로 나누어 형이 3조각, 동생이 2조각 먹었습니다. 남은 피자는 전체의 얼마인가요?", a: "3/8", d: ["5/8", "2/8", "3/5"], e: "8조각 중 3 + 2 = 5조각을 먹었으므로 남은 것은 8 - 5 = 3조각이에요. 전체의 3/8입니다." },
];
const g3t1u6: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const n = int(r, 3, 10), m = int(r, 1, n - 1);
      return q("E", `전체를 똑같이 ${n}로 나눈 것 중의 ${m}${eul(m)} 분수로 나타내면 무엇인가요?`, `${m}/${n}`, [`${n}/${m}`, `${n - m}/${n}`, `${m}/${n + 1}`, `1/${n}`], `전체를 똑같이 ${n}로 나눈 것 중의 ${m}${eun(m)} ${n}분의 ${m}이라 읽고 ${m}/${n}로 써요.`);
    },
    (r) => {
      const c = int(r, 1, 12), m = int(r, 1, 9);
      return q("E", `${c}cm ${m}mm는 몇 cm인가요?`, `${c}.${m}cm`, [`${c}${m}cm`, `${c}.0${m}cm`, `${c + 1}.${m}cm`, `${m}.${c}cm`], `1mm = 0.1cm이므로 ${m}mm = 0.${m}cm예요. ${c}cm ${m}mm = ${c}.${m}cm입니다.`);
    },
  ],
  M: [
    (r) => {
      const n = int(r, 5, 10);
      let a = int(r, 1, n - 1), b = int(r, 1, n - 1);
      if (a === b) b = a === 1 ? 2 : a - 1;
      const big = Math.max(a, b), small = Math.min(a, b);
      return q("M", `${a}/${n}${gwa(a)} ${b}/${n} 중에서 더 큰 분수는 무엇인가요?`, `${big}/${n}`, [`${small}/${n}`, `${big}/${n + 1}`, `${n}/${big}`], `분모가 같은 분수는 분자가 클수록 커요. ${big} > ${small}이므로 ${big}/${n}이 더 큽니다.`);
    },
    (r) => {
      const a = int(r, 11, 49), b = int(r, 11, 49);
      if (a === b) return q("M", `0.1이 ${a + 1}개인 수는 얼마인가요?`, dec((a + 1) * 10), [String(a + 1), dec(a + 1), dec((a + 1) * 100)], `0.1이 10개이면 1이에요. 0.1이 ${a + 1}개이면 ${dec((a + 1) * 10)}입니다.`);
      const x = dec(a * 10), y = dec(b * 10);
      return q("M", `${x}${gwa(a % 10)} ${y} 중에서 더 큰 소수는 무엇인가요?`, a > b ? x : y, [a > b ? y : x, dec(Math.max(a, b)), String(Math.max(a, b))], `소수점 왼쪽의 자연수 부분을 먼저 비교하고, 같으면 소수 첫째 자리를 비교해요. ${a > b ? x : y}이 더 큽니다.`);
    },
  ],
  H: [
    (r) => {
      const n = pick(r, [4, 5, 6, 8, 10]), m = int(r, 1, n - 1);
      return q("H", `색 테이프 한 개를 똑같이 ${n}칸으로 나누어 ${m}칸에 색칠했습니다. 색칠하지 않은 부분은 전체의 얼마인가요?`, `${n - m}/${n}`, [`${m}/${n}`, `${n - m}/${m}`, `${m}/${n - m}`, `1/${n}`], `${n}칸 중 ${m}칸에 색칠했으므로 색칠하지 않은 칸은 ${n} - ${m} = ${n - m}칸이에요. 전체의 ${n - m}/${n}입니다.`);
    },
    (r) => {
      let a = int(r, 2, 9), b = int(r, 2, 9);
      if (a === b) b = a === 9 ? 2 : a + 1;
      return q("H", `1/${a}${gwa(1)} 1/${b} 중에서 더 큰 분수는 무엇인가요?`, `1/${Math.min(a, b)}`, [`1/${Math.max(a, b)}`, "두 분수의 크기가 같다", `${Math.min(a, b)}/1`], `단위분수는 분모가 작을수록 커요. 전체를 적게 나눌수록 한 조각이 크기 때문이에요. ${Math.min(a, b)} < ${Math.max(a, b)}이므로 1/${Math.min(a, b)}이 더 큽니다.`);
    },
  ],
};

// ══════════════════════════════════════════════════════════
// 3학년 2학기
// ══════════════════════════════════════════════════════════

const g3t2u1: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 112, 432), b = 2;
      const s = a * b;
      return q("E", `${a} × ${b} = □`, s, [s + 10, s - 10, s + 100, a + b], `백의 자리, 십의 자리, 일의 자리를 각각 ${b}배 해서 더해요. ${a} × ${b} = ${s}입니다.`);
    },
    (r) => {
      const a = int(r, 2, 9) * 10, b = int(r, 2, 9) * 10;
      return q("E", `${a} × ${b} = □`, a * b, [a * b / 10, a * b * 10, (a / 10) * (b / 10), a * b + 100], `${a / 10} × ${b / 10} = ${(a / 10) * (b / 10)}이고, 0이 모두 2개이므로 뒤에 0을 2개 붙여요. ${a} × ${b} = ${a * b}입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 123, 389), b = int(r, 3, 8);
      const s = a * b;
      return q("M", `${a} × ${b} = □`, s, [s + 100, s - 10, s + 10, s - 100], `${a} × ${b}: ${a % 10} × ${b} = ${(a % 10) * b}, ${Math.floor(a / 10) % 10}0 × ${b} = ${(Math.floor(a / 10) % 10) * 10 * b}, ${Math.floor(a / 100)}00 × ${b} = ${Math.floor(a / 100) * 100 * b}. 모두 더하면 ${s}입니다.`);
    },
    (r) => {
      const a = int(r, 13, 39), b = int(r, 13, 29);
      const s = a * b;
      const slip = a * (b % 10) + a * Math.floor(b / 10);
      return q("M", `${a} × ${b} = □`, s, [slip, s + 10, s - 10, s + 100], `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${Math.floor(b / 10)}0 = ${a * Math.floor(b / 10) * 10}. 두 곱을 더하면 ${s}입니다. 십의 자리를 곱할 때 0을 빠뜨리지 않도록 해요.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 24, 48), b = int(r, 12, 30);
      const s = a * b;
      return q("H", `한 반에 학생이 ${a}명씩 있습니다. 각 학생에게 공책을 ${b}권씩 나누어 주려면 공책은 모두 몇 권이 필요한가요?`, `${s}권`, [`${a + b}권`, `${s + 10}권`, `${a * (b % 10) + a * Math.floor(b / 10)}권`, `${s - a}권`], `${a}명에게 ${b}권씩이므로 ${a} × ${b} = ${s}, 모두 ${s}권이 필요해요.`);
    },
    (r) => {
      const p = int(r, 12, 35) * 10, n = int(r, 3, 9), c = int(r, 2, 5) * 1000;
      const total = p * n;
      if (total >= c) {
        const n2 = Math.max(1, Math.floor((c - 100) / p));
        return q("H", `한 자루에 ${p}원인 연필을 ${n2}자루 사고 ${c}원을 냈습니다. 거스름돈은 얼마인가요?`, `${c - p * n2}원`, [`${p * n2}원`, `${c - p * n2 + 100}원`, `${c - p * n2 - 10}원`, `${c - p}원`], `연필값은 ${p} × ${n2} = ${p * n2}(원)이에요. 거스름돈은 ${c} - ${p * n2} = ${c - p * n2}(원)입니다.`);
      }
      return q("H", `한 자루에 ${p}원인 연필을 ${n}자루 사고 ${c}원을 냈습니다. 거스름돈은 얼마인가요?`, `${c - total}원`, [`${total}원`, `${c - total + 100}원`, `${c - total - 10}원`, `${c - p}원`], `연필값은 ${p} × ${n} = ${total}(원)이에요. 거스름돈은 ${c} - ${total} = ${c - total}(원)입니다.`);
    },
  ],
};

const g3t2u2: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const b = int(r, 2, 9), c = int(r, 11, 30), a = b * c;
      if (a > 99) return q("E", `${b * 10} ÷ ${b} = □`, 10, [b, 100, 1], `${b} × 10 = ${b * 10}이므로 ${b * 10} ÷ ${b} = 10입니다.`);
      return q("E", `${a} ÷ ${b} = □`, c, [c + 1, c - 1, c + 10, b], `${b} × ${c} = ${a}이므로 ${a} ÷ ${b} = ${c}입니다.`);
    },
    (r) => {
      const b = int(r, 2, 9), t = int(r, 2, 9) * 10 * b;
      if (t > 99) {
        const tt = b * 10;
        return q("E", `${tt} ÷ ${b} = □`, 10, [b, 100, 1], `${b} × 10 = ${tt}이므로 ${tt} ÷ ${b} = 10입니다.`);
      }
      return q("E", `${t} ÷ ${b} = □`, t / b, [t / b + 10, t / b / 10, t / b + 1, b], `${t / 10} ÷ ${b} = ${t / 10 / b}이고 ${t}${eun(t)} ${t / 10}의 10배이므로 몫도 10배인 ${t / b}입니다.`);
    },
  ],
  M: [
    (r) => {
      const b = int(r, 3, 9), qn = int(r, 6, 19), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("M", `${a} ÷ ${b}의 몫과 나머지를 구하세요.`, `몫 ${qn}, 나머지 ${rem}`, [`몫 ${qn + 1}, 나머지 ${rem}`, `몫 ${qn}, 나머지 ${rem + b > a ? rem + 1 : rem + b}`, `몫 ${qn - 1}, 나머지 ${rem + b}`, `몫 ${qn}, 나머지 ${(rem % (b - 1)) + 1 === rem ? rem + 1 : (rem % (b - 1)) + 1}`], `${b} × ${qn} = ${b * qn}이고 ${a} - ${b * qn} = ${rem}이에요. 나머지 ${rem}${eun(rem)} ${b}보다 작으므로 몫 ${qn}, 나머지 ${rem}입니다.`);
    },
    (r) => {
      const b = int(r, 3, 8), c = int(r, 21, 99), a = b * c;
      if (a > 999) return q("M", `${b * 50} ÷ ${b} = □`, 50, [5, 500, 49], `${b} × 50 = ${b * 50}이므로 ${b * 50} ÷ ${b} = 50입니다.`);
      return q("M", `${a} ÷ ${b} = □`, c, [c + 10, c - 1, c + 1, c * 10], `백의 자리부터 차례로 나누어요. ${b} × ${c} = ${a}이므로 ${a} ÷ ${b} = ${c}입니다.`);
    },
  ],
  H: [
    (r) => {
      const b = int(r, 4, 9), qn = int(r, 7, 15), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("H", `학생 ${a}명이 한 모둠에 ${b}명씩 모둠을 만들고, 남은 학생은 다른 모둠에 한 명씩 들어가기로 했습니다. ${b}명씩인 모둠을 최대한 많이 만들면 몇 모둠이 되고, 남는 학생은 몇 명인가요?`, `${qn}모둠, ${rem}명`, [`${qn + 1}모둠, ${rem}명`, `${qn}모둠, ${rem + 1}명`, `${qn - 1}모둠, ${rem + b}명`, `${qn + 1}모둠, 0명`], `${a} ÷ ${b} = ${qn} … ${rem}이에요. ${b}명씩 ${qn}모둠을 만들고 ${rem}명이 남습니다.`);
    },
    (r) => {
      const b = int(r, 3, 9), qn = int(r, 8, 30), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("H", `어떤 수를 ${b}로 나누었더니 몫이 ${qn}이고 나머지가 ${rem}이었습니다. 어떤 수는 얼마인가요?`, a, [b * qn, a + b, b * qn - rem, a - 1], `나누는 수 × 몫 + 나머지 = 나누어지는 수예요. ${b} × ${qn} + ${rem} = ${a}입니다.`);
    },
    (r) => {
      const b = int(r, 3, 6), qn = int(r, 8, 16), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("H", `사과 ${a}개를 한 상자에 ${b}개씩 담으려고 합니다. 사과를 모두 담으려면 상자는 적어도 몇 개 필요한가요?`, `${qn + 1}개`, [`${qn}개`, `${qn + 2}개`, `${rem}개`, `${qn - 1}개`], `${a} ÷ ${b} = ${qn} … ${rem}이에요. ${qn}상자에 담고 남은 ${rem}개도 담아야 하므로 상자는 ${qn} + 1 = ${qn + 1}개가 필요해요.`);
    },
  ],
};

const g3t2u3Fixed: Item[] = [
  { l: "E", s: "원의 한가운데에 있는 점을 무엇이라고 하나요?", a: "원의 중심", d: ["꼭짓점", "반지름", "지름"], e: "원을 그릴 때 누름 못이 꽂혔던 한가운데 점을 원의 중심이라고 해요." },
  { l: "M", s: "원의 지름에 대한 설명으로 옳은 것은 무엇인가요?", a: "원 안에 그을 수 있는 가장 긴 선분이다.", d: ["원의 중심과 원 위의 한 점을 이은 선분이다.", "한 원에 하나만 그을 수 있다.", "반지름의 절반이다."], e: "지름은 원의 중심을 지나도록 원 위의 두 점을 이은 선분으로, 원 안에서 가장 긴 선분이에요. 지름은 반지름의 2배이고, 한 원에 수없이 많이 그을 수 있어요." },
  { l: "M", s: "한 원에서 반지름은 몇 개 그을 수 있나요?", a: "셀 수 없이 많다", d: ["1개", "2개", "4개"], e: "원의 중심에서 원 위의 어느 점으로든 선분을 그을 수 있으므로 반지름은 셀 수 없이 많이 그을 수 있어요." },
];
const g3t2u3: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const rr = int(r, 2, 15);
      return q("E", `반지름이 ${rr}cm인 원의 지름은 몇 cm인가요?`, `${rr * 2}cm`, [`${rr}cm`, `${rr + 2}cm`, `${rr * 4}cm`, `${rr * 3}cm`], `지름은 반지름의 2배예요. ${rr} × 2 = ${rr * 2}이므로 ${rr * 2}cm입니다.`);
    },
    (r) => {
      const rr = int(r, 2, 15);
      return q("E", `지름이 ${rr * 2}cm인 원의 반지름은 몇 cm인가요?`, `${rr}cm`, [`${rr * 2}cm`, `${rr * 4}cm`, `${rr + 2}cm`, `${rr - 1}cm`], `반지름은 지름의 절반이에요. ${rr * 2} ÷ 2 = ${rr}이므로 ${rr}cm입니다.`);
    },
  ],
  M: [
    (r) => {
      const rr = int(r, 2, 9), n = int(r, 2, 5);
      const s = rr * 2 * n;
      return q("M", `반지름이 ${rr}cm인 원 ${n}개를 서로 맞닿게 한 줄로 늘어놓았습니다. 늘어놓은 원의 왼쪽 끝에서 오른쪽 끝까지의 길이는 몇 cm인가요?`, `${s}cm`, [`${rr * n}cm`, `${s + rr}cm`, `${s + rr * 2}cm`, `${s - rr}cm`], `원 한 개의 지름은 ${rr} × 2 = ${rr * 2}(cm)예요. 지름 ${n}개 길이이므로 ${rr * 2} × ${n} = ${s}(cm)입니다.`);
    },
  ],
  H: [
    (r) => {
      const rr = int(r, 2, 8);
      const side = rr * 4;
      return q("H", `정사각형 안에 크기가 같은 원 2개를 가로로 맞닿게 그렸더니, 두 원이 정사각형의 왼쪽과 오른쪽 변에 꼭 맞았습니다. 원의 반지름이 ${rr}cm일 때 정사각형의 한 변의 길이는 몇 cm인가요?`, `${side}cm`, [`${rr * 2}cm`, `${rr * 8}cm`, `${rr * 3}cm`], `원 2개의 지름을 합한 길이가 정사각형의 한 변이에요. 지름은 ${rr * 2}cm이므로 ${rr * 2} × 2 = ${side}(cm)입니다.`);
    },
    (r) => {
      const big = int(r, 4, 12) * 2;
      const small = big / 2;
      return q("H", `큰 원의 지름이 ${big}cm입니다. 큰 원 안에 크기가 같은 작은 원 2개를 큰 원의 지름을 따라 꼭 맞게 그렸습니다. 작은 원의 반지름은 몇 cm인가요?`, `${small / 2}cm`, [`${small}cm`, `${big}cm`, `${small / 2 + 1}cm`, `${big / 4 + 2}cm`], `작은 원 2개의 지름을 합하면 큰 원의 지름 ${big}cm예요. 작은 원의 지름은 ${big} ÷ 2 = ${small}(cm), 반지름은 ${small} ÷ 2 = ${small / 2}(cm)입니다.`);
    },
  ],
};

const g3t2u4: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const den = int(r, 2, 9), w = int(r, 1, 3), n = int(r, 1, den - 1);
      const num = w * den + n;
      return q("E", `대분수 ${frac(num, den)}${eul(den)} 가분수로 나타내면 무엇인가요?`, `${num}/${den}`, [`${w + n}/${den}`, `${w * n}/${den}`, `${num + 1}/${den}`, `${num}/${den + 1}`], `${w} = ${w * den}/${den}이에요. ${w * den}/${den}에 ${n}/${den}${eul(n)} 더하면 ${num}/${den}입니다.`);
    },
    (r) => {
      const den = int(r, 3, 9);
      const tot = den * int(r, 2, 4);
      return q("E", `${tot}의 1/${den}${eun(den)} 얼마인가요?`, tot / den, [tot / den + 1, tot - den, den, tot / den * 2], `${tot}${eul(tot)} 똑같이 ${den}묶음으로 나눈 것 중의 1묶음이에요. ${tot} ÷ ${den} = ${tot / den}입니다.`);
    },
  ],
  M: [
    (r) => {
      const den = int(r, 3, 9), w = int(r, 1, 4), n = int(r, 1, den - 1);
      const num = w * den + n;
      return q("M", `가분수 ${num}/${den}${eul(den)} 대분수로 나타내면 무엇인가요?`, frac(num, den), [frac(num + den, den), `${n}${gwa(n)} ${w}/${den}`, frac(num - 1, den) === frac(num, den) ? frac(num + 1, den) : frac(num - 1, den), frac(num, den + 1)], `${num} ÷ ${den} = ${w} … ${n}이므로 ${num}/${den} = ${frac(num, den)}입니다.`);
    },
    (r) => {
      const den = int(r, 3, 8), m = int(r, 2, den - 1), unit = int(r, 2, 5);
      const tot = den * unit;
      return q("M", `${tot}의 ${m}/${den}${eun(den)} 얼마인가요?`, unit * m, [unit, unit * m + 1, tot - unit * m, unit * (m + 1)], `${tot}의 1/${den}${eun(den)} ${tot} ÷ ${den} = ${unit}이에요. ${m}/${den}${eun(den)} 그 ${m}배이므로 ${unit} × ${m} = ${unit * m}입니다.`);
    },
  ],
  H: [
    (r) => {
      const den = int(r, 4, 9);
      let a = int(r, den + 1, den * 3 - 1), b = int(r, den + 1, den * 3 - 1);
      if (a === b || a % den === 0 || b % den === 0) { a = den + 1; b = den * 2 + 1; }
      const fa = frac(a, den);
      return q("H", `${fa}${gwa(Math.floor(a / den))} ${b}/${den} 중에서 더 큰 수는 무엇인가요?`, a > b ? fa : `${b}/${den}`, [a > b ? `${b}/${den}` : fa, "두 수의 크기가 같다", `1/${den}`, `${den - 1}/${den}`], `${fa}${eul(den)} 가분수로 바꾸면 ${a}/${den}이에요. 분모가 같으면 분자가 큰 쪽이 크므로 ${a > b ? fa : `${b}/${den}`}이 더 큽니다.`);
    },
    (r) => {
      const den = pick(r, [3, 4, 5, 6]), unit = int(r, 3, 8), m = int(r, 1, den - 1);
      const tot = den * unit;
      const left = tot - unit * m;
      return q("H", `색종이 ${tot}장 중에서 ${m}/${den}${eul(den)} 동생에게 주었습니다. 남은 색종이는 몇 장인가요?`, `${left}장`, [`${unit * m}장`, `${unit}장`, `${left + unit}장`, `${tot - m}장`], `${tot}의 1/${den}${eun(den)} ${unit}장이므로 ${m}/${den}${eun(den)} ${unit * m}장이에요. 남은 색종이는 ${tot} - ${unit * m} = ${left}(장)입니다.`);
    },
  ],
};

const g3t2u5: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const L = int(r, 1, 9), m = int(r, 1, 9) * 100;
      return q("E", `${L}L ${m}mL는 몇 mL인가요?`, `${L * 1000 + m}mL`, [`${L * 100 + m}mL`, `${L + m}mL`, `${L * 1000 + m + 100}mL`, `${L * 10000 + m}mL`], `1L = 1000mL이므로 ${L}L = ${L * 1000}mL예요. ${L * 1000} + ${m} = ${L * 1000 + m}이므로 ${L * 1000 + m}mL입니다.`);
    },
    (r) => {
      const k = int(r, 1, 9), g = int(r, 1, 9) * 100 + int(r, 0, 9) * 10;
      return q("E", `${k * 1000 + g}g은 몇 kg 몇 g인가요?`, `${k}kg ${g}g`, [`${k * 10}kg ${g}g`, `${k}kg ${g / 10}g`, `${k + 1}kg ${g}g`, `${Math.floor((k * 1000 + g) / 100)}kg ${g % 100}g`], `1000g = 1kg이므로 ${k * 1000 + g}g = ${k}kg ${g}g입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 1, 4), am = int(r, 300, 800), b = int(r, 1, 4), bm = int(r, 1000 - am + 50, 900);
      const t = a * 1000 + am + b * 1000 + bm;
      return q("M", `물이 ${a}L ${am}mL 들어 있는 통에 ${b}L ${bm}mL를 더 부었습니다. 통에 든 물은 모두 몇 L 몇 mL인가요?`, `${Math.floor(t / 1000)}L ${t % 1000}mL`, [`${a + b}L ${am + bm}mL`, `${a + b}L ${t % 1000}mL`, `${Math.floor(t / 1000) + 1}L ${t % 1000}mL`, `${Math.floor(t / 1000)}L ${(t % 1000) + 100}mL`], `mL끼리 더하면 ${am} + ${bm} = ${am + bm}mL = 1L ${am + bm - 1000}mL예요. L는 ${a} + ${b} + 1 = ${Math.floor(t / 1000)}L, 답은 ${Math.floor(t / 1000)}L ${t % 1000}mL입니다.`);
    },
    (r) => {
      const a = int(r, 3, 8), ag = int(r, 100, 500), b = int(r, 1, a - 1), bg = int(r, ag + 100, 900);
      const t = a * 1000 + ag - (b * 1000 + bg);
      return q("M", `${a}kg ${ag}g - ${b}kg ${bg}g은 몇 kg 몇 g인가요?`, `${Math.floor(t / 1000)}kg ${t % 1000}g`, [`${a - b}kg ${bg - ag}g`, `${a - b}kg ${t % 1000}g`, `${Math.floor(t / 1000)}kg ${(t % 1000) + 100}g`, `${Math.floor(t / 1000) + 1}kg ${t % 1000}g`], `g끼리 뺄 수 없으므로 1kg을 1000g으로 받아내려요. ${1000 + ag} - ${bg} = ${t % 1000}g, ${a - 1} - ${b} = ${Math.floor(t / 1000)}kg. 답은 ${Math.floor(t / 1000)}kg ${t % 1000}g입니다.`);
    },
  ],
  H: [
    (r) => {
      const cup = int(r, 2, 5) * 100, n = int(r, 3, 9);
      const total = cup * n;
      const bottle = Math.ceil((total + 200) / 1000);
      const left = bottle * 1000 - total;
      return q("H", `${bottle}L짜리 주스 한 병을 ${cup}mL들이 컵에 가득 채워 ${n}번 따랐습니다. 병에 남은 주스는 몇 mL인가요?`, `${left}mL`, [`${total}mL`, `${left + cup}mL`, `${bottle * 100 - total > 0 ? bottle * 100 - total : left + 100}mL`, `${left - 100 > 0 ? left - 100 : left + 200}mL`], `따른 양은 ${cup} × ${n} = ${total}(mL)예요. ${bottle}L = ${bottle * 1000}mL이므로 남은 양은 ${bottle * 1000} - ${total} = ${left}(mL)입니다.`);
    },
    (r) => {
      const bag = int(r, 2, 6), bagG = int(r, 1, 9) * 100, box = int(r, 1, 3), boxG = int(r, 1, 9) * 100;
      const t = bag * 1000 + bagG + box * 1000 + boxG;
      const diff = Math.abs(bag * 1000 + bagG - (box * 1000 + boxG));
      return q("H", `가방의 무게는 ${bag}kg ${bagG}g이고 상자의 무게는 ${box}kg ${boxG}g입니다. 두 물건의 무게를 더하면 몇 g인가요?`, `${t}g`, [`${t + 1000}g`, `${diff}g`, `${(bag + box) * 100 + bagG + boxG}g`, `${t - 100}g`], `${bag}kg ${bagG}g = ${bag * 1000 + bagG}g, ${box}kg ${boxG}g = ${box * 1000 + boxG}g이에요. 더하면 ${t}g입니다.`);
    },
  ],
};

const FRUITS = ["사과", "배", "귤", "포도", "딸기", "바나나"];
const g3t2u6: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const vals = FRUITS.slice(0, 4).map(() => int(r, 3, 12));
      if (new Set(vals).size < 4) vals[3] = Math.max(...vals) + 1;
      const best = FRUITS[vals.indexOf(Math.max(...vals))];
      const table = FRUITS.slice(0, 4).map((f, i) => `${f} ${vals[i]}명`).join(", ");
      return q("E", `반 학생들이 좋아하는 과일을 조사한 표입니다.\n\n${table}\n\n가장 많은 학생이 좋아하는 과일은 무엇인가요?`, best, FRUITS.slice(0, 4).filter((f) => f !== best), `학생 수가 가장 큰 과일을 찾아요. 가장 많은 학생이 좋아하는 과일은 ${best}(${Math.max(...vals)}명)입니다.`);
    },
    (r) => {
      const big = int(r, 1, 5), small = int(r, 1, 9);
      return q("E", `그림그래프에서 큰 그림은 10명, 작은 그림은 1명을 나타냅니다. 큰 그림 ${big}개와 작은 그림 ${small}개는 몇 명인가요?`, `${big * 10 + small}명`, [`${big + small}명`, `${small * 10 + big}명`, `${big * 10}명`, `${big * 10 + small + 10}명`], `큰 그림 ${big}개는 ${big * 10}명, 작은 그림 ${small}개는 ${small}명이에요. 모두 ${big * 10 + small}명입니다.`);
    },
  ],
  M: [
    (r) => {
      const vals = [int(r, 4, 9), int(r, 4, 9), int(r, 4, 9)];
      const x = int(r, 2, 9);
      const total = vals[0] + vals[1] + vals[2] + x;
      return q("M", `좋아하는 계절을 조사한 표입니다.\n\n봄 ${vals[0]}명, 여름 ${vals[1]}명, 가을 □명, 겨울 ${vals[2]}명, 합계 ${total}명\n\n가을을 좋아하는 학생은 몇 명인가요?`, `${x}명`, [`${x + 1}명`, `${total - vals[0] - vals[1]}명`, `${x + 2}명`, `${total}명`], `합계에서 나머지 계절의 학생 수를 빼요. ${total} - ${vals[0]} - ${vals[1]} - ${vals[2]} = ${x}이므로 ${x}명입니다.`);
    },
    (r) => {
      const a = int(r, 12, 40), b = int(r, 12, 40);
      if (a === b) return q("M", `그림그래프에서 큰 그림은 10권, 작은 그림은 1권을 나타냅니다. 큰 그림 2개와 작은 그림 3개는 몇 권인가요?`, "23권", ["5권", "32권", "20권"], "큰 그림 2개는 20권, 작은 그림 3개는 3권, 모두 23권입니다.");
      return q("M", `마을별 학생 수를 조사했더니 가 마을은 ${a}명, 나 마을은 ${b}명이었습니다. 어느 마을 학생이 몇 명 더 많은가요?`, `${a > b ? "가" : "나"} 마을, ${Math.abs(a - b)}명`, [`${a > b ? "나" : "가"} 마을, ${Math.abs(a - b)}명`, `${a > b ? "가" : "나"} 마을, ${a + b}명`, `${a > b ? "가" : "나"} 마을, ${Math.abs(a - b) + 1}명`], `${Math.max(a, b)} - ${Math.min(a, b)} = ${Math.abs(a - b)}이므로 ${a > b ? "가" : "나"} 마을 학생이 ${Math.abs(a - b)}명 더 많아요.`);
    },
  ],
  H: [
    (r) => {
      const v = [int(r, 21, 45), int(r, 21, 45), int(r, 21, 45)];
      if ((v[0] + v[1] + v[2]) % 10 === 0) v[2] += 3; // 작은 그림 0개가 되지 않게
      const t = v[0] + v[1] + v[2];
      const big = Math.floor(t / 10), small = t % 10;
      return q("H", `세 마을에서 기르는 소의 수가 각각 ${v[0]}마리, ${v[1]}마리, ${v[2]}마리입니다. 세 마을의 소를 모두 그림그래프로 나타낼 때, 큰 그림이 10마리, 작은 그림이 1마리라면 큰 그림과 작은 그림은 각각 몇 개를 그려야 하나요?`, `큰 그림 ${big}개, 작은 그림 ${small}개`, [`큰 그림 ${small}개, 작은 그림 ${big}개`, `큰 그림 ${big - 1}개, 작은 그림 ${small + 10}개`, `큰 그림 ${big + 1}개, 작은 그림 ${small}개`], `소는 모두 ${v[0]} + ${v[1]} + ${v[2]} = ${t}(마리)예요. ${t} = 10 × ${big} + ${small}이므로 큰 그림 ${big}개, 작은 그림 ${small}개를 그려요.`);
    },
    (r) => {
      const a = int(r, 5, 9), b = int(r, 5, 9), c = int(r, 5, 9);
      const total = (a + b + c) * 2;
      const x = total - a - b - c;
      return q("H", `학급 문고의 종류별 책 수를 조사했습니다. 동화책 ${a}권, 위인전 ${b}권, 과학책 ${c}권, 만화책 □권이고, 만화책 수는 나머지 세 종류의 책 수를 합한 것과 같습니다. 책은 모두 몇 권인가요?`, `${total}권`, [`${x}권`, `${a + b + c + 1}권`, `${total + 2}권`, `${total - c}권`], `만화책은 ${a} + ${b} + ${c} = ${x}(권)이에요. 모두 ${x} + ${x} = ${total}(권)입니다.`);
    },
  ],
};

// ══════════════════════════════════════════════════════════
// 4학년 1학기
// ══════════════════════════════════════════════════════════

const g4t1u1: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 9);
      const n = a * 10000 + b * 1000 + c * 10;
      return q("E", `10000이 ${a}개, 1000이 ${b}개, 10이 ${c}개인 수는 얼마인가요?`, n, [a * 1000 + b * 100 + c, a * 10000 + b * 1000 + c, a * 100000 + b * 1000 + c * 10, n + 100], `10000이 ${a}개면 ${a * 10000}, 1000이 ${b}개면 ${b * 1000}, 10이 ${c}개면 ${c * 10}이에요. 모두 더하면 ${n}입니다.`);
    },
    (r) => {
      const opts = [["1000이 10개인 수", "10000"], ["1만이 10개인 수", "10만"], ["1000만이 10개인 수", "1억"], ["1000억이 10개인 수", "1조"]] as const;
      const [s, a] = pick(r, opts);
      return q("E", `${s}는 무엇인가요?`, a, ["10000", "10만", "100만", "1억", "1조", "1000만"].filter((x) => x !== a), `${s}는 ${a}예요. 어떤 수가 10개 모이면 한 자리 위의 수가 됩니다.`);
    },
  ],
  M: [
    (r) => {
      const digits = Array.from({ length: 8 }, () => int(r, 1, 9));
      const pos = int(r, 4, 7); // 0=일의 자리 … 7=천만
      const n = Number(digits.join(""));
      const d = digits[7 - pos];
      const val = d * 10 ** pos;
      const name = ["일", "십", "백", "천", "만", "십만", "백만", "천만"][pos];
      return q("M", `${n}에서 ${name}의 자리 숫자가 나타내는 값은 얼마인가요?`, bigKo(val) === String(val) ? val : `${val}`, [`${d * 10 ** (pos - 1)}`, `${d * 10 ** (pos + 1)}`, `${d}`, `${val + 1}`], `${name}의 자리 숫자는 ${d}이고, ${d} × ${10 ** pos} = ${val}이므로 ${val}${eul(val)} 나타내요.`);
    },
    (r) => {
      const start = int(r, 11, 89) * 10000, step = pick(r, [10000, 100000]);
      const seq = [0, 1, 2, 3].map((i) => start + step * i);
      const next = start + step * 4;
      return q("M", `${step === 10000 ? "1만" : "10만"}씩 뛰어 세었습니다. 다음에 올 수는 얼마인가요?\n\n${seq.join(" - ")} - □`, next, [next + step, next - step / 10, seq[3] + step * 10, next + 1000], `${step === 10000 ? "만" : "십만"}의 자리 수가 1씩 커져요. ${seq[3]} 다음은 ${next}입니다.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 2, 9), b = int(r, 1000, 9999), c = int(r, 1000, 9999);
      const n1 = a * 1e8 + b * 1e4 + c;
      const n2 = a * 1e8 + (b + int(r, 1, 50)) * 1e4 + int(r, 1000, 9999);
      return q("H", `두 수의 크기를 비교했을 때 더 큰 수는 무엇인가요?\n\n가: ${bigKo(n1)}\n나: ${bigKo(n2)}`, `나: ${bigKo(n2)}`, [`가: ${bigKo(n1)}`, "가와 나는 같다", `가: ${bigKo(n1 + 1e8)}`], `두 수 모두 ${a}억이에요. 억이 같으면 만 단위를 비교해요. ${b}만 < ${Math.floor((n2 % 1e8) / 1e4)}만이므로 나가 더 큽니다.`);
    },
    (r) => {
      const m = int(r, 2, 9);
      const total = m * 1e8;
      const per = pick(r, [1e6, 1e7]);
      const cnt = total / per;
      return q("H", `${m}억 원을 ${per === 1e6 ? "100만" : "1000만"} 원짜리 묶음으로 나누면 몇 묶음이 되나요?`, `${cnt}묶음`, [`${cnt / 10}묶음`, `${cnt * 10}묶음`, `${m}묶음`], `1억은 ${per === 1e6 ? "100만이 100개" : "1000만이 10개"}인 수예요. ${m}억은 ${per === 1e6 ? "100만" : "1000만"}이 ${cnt}개이므로 ${cnt}묶음입니다.`);
    },
  ],
};

const g4t1u2: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 2, 17) * 5, b = int(r, 2, 17) * 5;
      return q("E", `${a}° + ${b}° = □°`, `${a + b}°`, [`${a + b + 10}°`, `${Math.abs(a - b) || 5}°`, `${a + b - 5}°`, `${a + b + 5}°`], `각도의 합은 자연수의 덧셈처럼 계산해요. ${a} + ${b} = ${a + b}이므로 ${a + b}°입니다.`);
    },
    (r) => {
      const a = int(r, 5, 85);
      const kind = a < 90 ? "예각" : "둔각";
      return q("E", `${a}°인 각은 예각, 직각, 둔각 중 무엇인가요?`, kind, ["예각", "직각", "둔각", "평각"].filter((x) => x !== kind), `0°보다 크고 직각(90°)보다 작은 각은 예각이에요. ${a}°는 90°보다 작으므로 예각입니다.`);
    },
    (r) => {
      const a = int(r, 95, 175);
      return q("E", `${a}°인 각은 예각, 직각, 둔각 중 무엇인가요?`, "둔각", ["예각", "직각", "평각"], `직각(90°)보다 크고 180°보다 작은 각은 둔각이에요. ${a}°는 둔각입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 30, 80), b = int(r, 30, 170 - a);
      const c = 180 - a - b;
      return q("M", `삼각형의 두 각이 ${a}°, ${b}°입니다. 나머지 한 각은 몇 도인가요?`, `${c}°`, [`${360 - a - b}°`, `${a + b}°`, `${c + 10}°`, `${90 - c > 0 ? 90 - c : c - 5}°`], `삼각형의 세 각의 크기의 합은 180°예요. 180 - ${a} - ${b} = ${c}이므로 ${c}°입니다.`);
    },
    (r) => {
      const a = int(r, 120, 175) , b = int(r, 25, a - 20);
      return q("M", `${a}° - ${b}° = □°`, `${a - b}°`, [`${a + b}°`, `${a - b + 10}°`, `${a - b - 10}°`, `${180 - a + b}°`], `각도의 차는 자연수의 뺄셈처럼 계산해요. ${a} - ${b} = ${a - b}이므로 ${a - b}°입니다.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 60, 120), b = int(r, 50, 110), c = int(r, 50, 100);
      const d = 360 - a - b - c;
      if (d <= 20 || d >= 180) return q("H", `사각형의 세 각이 90°, 90°, 100°입니다. 나머지 한 각은 몇 도인가요?`, "80°", ["100°", "90°", "260°"], "사각형의 네 각의 크기의 합은 360°예요. 360 - 90 - 90 - 100 = 80이므로 80°입니다.");
      return q("H", `사각형의 세 각이 ${a}°, ${b}°, ${c}°입니다. 나머지 한 각은 몇 도인가요?`, `${d}°`, [`${180 - (a + b + c) % 180}°`, `${d + 10}°`, `${a + b + c}°`, `${d - 10}°`], `사각형의 네 각의 크기의 합은 360°예요. 360 - ${a} - ${b} - ${c} = ${d}이므로 ${d}°입니다.`);
    },
    (r) => {
      const a = int(r, 25, 65);
      return q("H", `직각을 두 각으로 나누었더니 한 각이 ${a}°였습니다. 다른 한 각은 몇 도인가요?`, `${90 - a}°`, [`${180 - a}°`, `${a}°`, `${90 + a}°`, `${100 - a}°`], `직각은 90°예요. 90 - ${a} = ${90 - a}이므로 ${90 - a}°입니다.`);
    },
    (r) => {
      const h = pick(r, [1, 2, 4, 5]);
      const ang = h * 30;
      return q("H", `시계가 ${h}시를 가리킬 때 긴바늘과 짧은바늘이 이루는 작은 쪽의 각은 몇 도인가요?`, `${ang}°`, [`${ang + 30}°`, `${ang - 30 > 0 ? ang - 30 : 90}°`, `${360 - ang}°`], `시계의 큰 눈금 한 칸은 360 ÷ 12 = 30°예요. ${h}시에는 두 바늘 사이가 ${h}칸이므로 30 × ${h} = ${ang}°입니다.`);
    },
  ],
};

const g4t1u3: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 120, 480), b = pick(r, [10, 20, 30, 40, 50]);
      return q("E", `${a} × ${b} = □`, a * b, [a * b / 10, a * b * 10, a * (b / 10), a * b + 100], `${a} × ${b / 10} = ${a * (b / 10)}이고, ${b}${eun(b)} ${b / 10}의 10배이므로 곱도 10배인 ${a * b}입니다.`);
    },
    (r) => {
      const b = pick(r, [20, 30, 40, 50, 60]), c = int(r, 3, 9);
      return q("E", `${b * c} ÷ ${b} = □`, c, [c * 10, c + 1, b, c - 1], `${b} × ${c} = ${b * c}이므로 ${b * c} ÷ ${b} = ${c}입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 124, 589), b = int(r, 13, 48);
      const s = a * b;
      const slip = a * (b % 10) + a * Math.floor(b / 10);
      return q("M", `${a} × ${b} = □`, s, [slip, s + 100, s - 10, s + 1000], `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${Math.floor(b / 10)}0 = ${a * Math.floor(b / 10) * 10}. 두 곱을 더하면 ${s}입니다.`);
    },
    (r) => {
      const b = int(r, 12, 39), qn = int(r, 4, 9), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("M", `${a} ÷ ${b}의 몫과 나머지를 구하세요.`, `몫 ${qn}, 나머지 ${rem}`, [`몫 ${qn + 1}, 나머지 ${rem}`, `몫 ${qn - 1}, 나머지 ${rem + b}`, `몫 ${qn}, 나머지 ${rem + 1}`, `몫 ${qn}, 나머지 ${b - rem === rem ? rem + 2 : b - rem}`], `${b} × ${qn} = ${b * qn}, ${a} - ${b * qn} = ${rem}이에요. 나머지 ${rem}${eun(rem)} ${b}보다 작으므로 몫 ${qn}, 나머지 ${rem}입니다.`);
    },
  ],
  H: [
    (r) => {
      const b = int(r, 12, 35), qn = int(r, 11, 28), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      if (a > 999) return q("H", `어떤 수를 25로 나누었더니 몫이 13, 나머지가 7이었습니다. 어떤 수는 얼마인가요?`, 332, [325, 357, 318], "25 × 13 + 7 = 332이므로 어떤 수는 332입니다.");
      return q("H", `어떤 수를 ${b}로 나누었더니 몫이 ${qn}, 나머지가 ${rem}이었습니다. 어떤 수는 얼마인가요?`, a, [b * qn, a + b, b * qn - rem, a + 10], `나누는 수 × 몫 + 나머지 = 어떤 수예요. ${b} × ${qn} + ${rem} = ${a}입니다.`);
    },
    (r) => {
      const price = int(r, 15, 45) * 10, n = int(r, 12, 35);
      const t = price * n;
      return q("H", `한 개에 ${price}원인 지우개를 ${n}개 사려고 합니다. 필요한 돈은 모두 얼마인가요?`, `${t}원`, [`${price * (n % 10) + price * Math.floor(n / 10)}원`, `${t + 100}원`, `${t - price}원`, `${t * 10}원`], `${price} × ${n} = ${t}이므로 ${t}원이 필요해요.`);
    },
    (r) => {
      const b = int(r, 15, 30), qn = int(r, 6, 20), rem = int(r, 1, b - 1);
      const a = b * qn + rem;
      return q("H", `공책 ${a}권을 한 묶음에 ${b}권씩 묶으려고 합니다. 남는 공책 없이 모두 묶으려면 공책은 적어도 몇 권 더 있어야 하나요?`, `${b - rem}권`, [`${rem}권`, `${b}권`, `${b - rem + 1}권`, `${qn}권`], `${a} ÷ ${b} = ${qn} … ${rem}이에요. 남은 ${rem}권으로 한 묶음을 더 만들려면 ${b} - ${rem} = ${b - rem}(권)이 더 있어야 해요.`);
    },
  ],
};

const DIRS = ["위쪽", "오른쪽", "아래쪽", "왼쪽"] as const;
const g4t1u4Fixed: Item[] = [
  { l: "E", s: "도형을 어느 방향으로 밀어도 바뀌지 않는 것은 무엇인가요?", a: "도형의 모양과 크기", d: ["도형의 위치", "도형이 놓인 칸", "도형의 왼쪽과 오른쪽"], e: "도형을 밀면 위치만 바뀌고 모양과 크기는 그대로예요." },
  { l: "E", s: "도형을 오른쪽으로 뒤집으면 어떻게 되나요?", a: "도형의 왼쪽과 오른쪽이 서로 바뀐다.", d: ["도형의 위쪽과 아래쪽이 서로 바뀐다.", "도형의 모양이 전혀 바뀌지 않는다.", "도형의 크기가 두 배가 된다."], e: "도형을 오른쪽이나 왼쪽으로 뒤집으면 왼쪽과 오른쪽이 서로 바뀌어요. 위쪽이나 아래쪽으로 뒤집으면 위쪽과 아래쪽이 바뀌어요." },
  { l: "M", s: "도형을 시계 방향으로 90°만큼 돌린 것과 결과가 같은 것은 무엇인가요?", a: "시계 반대 방향으로 270°만큼 돌리기", d: ["시계 반대 방향으로 90°만큼 돌리기", "시계 방향으로 180°만큼 돌리기", "시계 방향으로 270°만큼 돌리기"], e: "한 바퀴는 360°예요. 시계 방향으로 90° 돌린 것은 시계 반대 방향으로 360 - 90 = 270° 돌린 것과 같아요." },
  { l: "M", s: "도형을 위쪽으로 두 번 뒤집으면 어떻게 되나요?", a: "처음 도형과 같아진다.", d: ["왼쪽과 오른쪽이 바뀐다.", "시계 방향으로 90° 돌린 것과 같다.", "위쪽과 아래쪽이 바뀐다."], e: "위쪽으로 한 번 뒤집으면 위아래가 바뀌고, 한 번 더 뒤집으면 다시 처음 모양으로 돌아와요." },
  { l: "H", s: "도형을 시계 방향으로 180°만큼 돌린 것과 결과가 같은 것은 무엇인가요?", a: "시계 반대 방향으로 180°만큼 돌리기", d: ["시계 방향으로 90°만큼 돌리기", "오른쪽으로 한 번 뒤집기", "아래쪽으로 한 번 밀기"], e: "180°는 반 바퀴예요. 시계 방향이든 시계 반대 방향이든 반 바퀴를 돌리면 결과가 같아요." },
  { l: "H", s: "숫자 카드 '2'를 오른쪽으로 뒤집은 다음 다시 왼쪽으로 뒤집으면 어떤 모양이 되나요?", a: "처음과 같은 '2' 모양", d: ["왼쪽과 오른쪽이 바뀐 모양", "위쪽과 아래쪽이 바뀐 모양", "시계 방향으로 90° 돌린 모양"], e: "오른쪽으로 뒤집으면 좌우가 바뀌고, 다시 왼쪽으로 뒤집으면 좌우가 또 바뀌어 처음 모양으로 돌아와요." },
];
const g4t1u4: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const x = int(r, 1, 5), y = int(r, 1, 5), dx = int(r, 1, 4);
      return q("E", `모눈종이에서 왼쪽에서 ${x}번째 칸, 아래에서 ${y}번째 칸에 있는 점을 오른쪽으로 ${dx}칸 밀었습니다. 점은 왼쪽에서 몇 번째 칸으로 옮겨지나요?`, `${x + dx}번째 칸`, [`${x}번째 칸`, `${x - dx > 0 ? x - dx : x + dx + 1}번째 칸`, `${x + dx + 1}번째 칸`, `${y + dx}번째 칸`], `오른쪽으로 밀면 왼쪽에서 센 칸 수가 커져요. ${x} + ${dx} = ${x + dx}이므로 ${x + dx}번째 칸입니다.`);
    },
  ],
  M: [
    (r) => {
      const start = int(r, 0, 3), turns = pick(r, [1, 2, 3]);
      const ang = turns * 90;
      const end = DIRS[(start + turns) % 4];
      return q("M", `${DIRS[start]}을 가리키는 화살표를 시계 방향으로 ${ang}°만큼 돌렸습니다. 화살표는 어느 쪽을 가리키나요?`, end, DIRS.filter((d) => d !== end), `시계 방향으로 90°를 돌릴 때마다 위쪽 → 오른쪽 → 아래쪽 → 왼쪽 순서로 바뀌어요. ${DIRS[start]}에서 ${turns}번 바꾸면 ${end}입니다. (${ang}°)`);
    },
    (r) => {
      const start = int(r, 0, 3), turns = pick(r, [1, 3]);
      const end = DIRS[(start - turns + 8) % 4];
      return q("M", `${DIRS[start]}을 가리키는 화살표를 시계 반대 방향으로 ${turns * 90}°만큼 돌렸습니다. 화살표는 어느 쪽을 가리키나요?`, end, DIRS.filter((d) => d !== end), `시계 반대 방향으로 90°를 돌릴 때마다 위쪽 → 왼쪽 → 아래쪽 → 오른쪽 순서로 바뀌어요. ${DIRS[start]}에서 ${turns}번 바꾸면 ${end}입니다. (${turns * 90}°)`);
    },
  ],
  H: [
    (r) => {
      const start = pick(r, [1, 3]); // 오른쪽/왼쪽
      const flip = pick(r, ["오른쪽", "위쪽"] as const);
      const end = flip === "오른쪽" ? DIRS[start === 1 ? 3 : 1] : DIRS[start];
      return q("H", `${DIRS[start]}을 가리키는 화살표를 ${flip}으로 뒤집었습니다. 화살표는 어느 쪽을 가리키나요?`, end, DIRS.filter((d) => d !== end), flip === "오른쪽" ? `오른쪽으로 뒤집으면 왼쪽과 오른쪽이 바뀌어요. 그래서 ${DIRS[start]}을 가리키던 화살표는 ${end}을 가리켜요.` : `위쪽으로 뒤집으면 위쪽과 아래쪽만 바뀌고 왼쪽·오른쪽은 그대로예요. 그래서 화살표는 그대로 ${end}을 가리켜요.`);
    },
    (r) => {
      const start = int(r, 0, 3), t1 = pick(r, [1, 2]), t2 = pick(r, [1, 2, 3]);
      const end = DIRS[(start + t1 - t2 + 8) % 4];
      return q("H", `${DIRS[start]}을 가리키는 화살표를 시계 방향으로 ${t1 * 90}°만큼 돌린 다음, 시계 반대 방향으로 ${t2 * 90}°만큼 돌렸습니다. 화살표는 어느 쪽을 가리키나요?`, end, DIRS.filter((d) => d !== end), `시계 방향 ${t1 * 90}°와 시계 반대 방향 ${t2 * 90}°를 합쳐 생각해요. 90°를 한 칸으로 보면 ${t1}칸 갔다가 ${t2}칸 되돌아와서 ${end}을 가리킵니다.`);
    },
  ],
};

const SUBJ = ["국어", "수학", "사회", "과학", "체육", "음악"];
const g4t1u5: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const unit = pick(r, [1, 2, 5]), cells = int(r, 3, 9);
      return q("E", `막대그래프의 세로 눈금 한 칸이 ${unit}명을 나타냅니다. 막대의 길이가 ${cells}칸이면 몇 명인가요?`, `${unit * cells}명`, [`${cells}명`, `${unit * cells + unit}명`, `${unit + cells}명`, `${unit * (cells - 1)}명`], `한 칸이 ${unit}명이므로 ${cells}칸은 ${unit} × ${cells} = ${unit * cells}(명)입니다.`);
    },
    (r) => {
      const vals = [0, 1, 2, 3].map(() => int(r, 3, 15));
      while (new Set(vals).size < 4) vals[int(r, 0, 3)] += 1;
      const subs = SUBJ.slice(0, 4);
      const min = subs[vals.indexOf(Math.min(...vals))];
      return q("E", `좋아하는 과목을 조사하여 막대그래프로 나타냈습니다. 막대의 길이가 나타내는 학생 수는 다음과 같습니다.\n\n${subs.map((s, i) => `${s} ${vals[i]}명`).join(", ")}\n\n막대가 가장 짧은 과목은 무엇인가요?`, min, subs.filter((s) => s !== min), `막대가 가장 짧은 과목은 학생 수가 가장 적은 과목이에요. 가장 적은 과목은 ${min}(${Math.min(...vals)}명)입니다.`);
    },
  ],
  M: [
    (r) => {
      const unit = 2;
      const v = [int(r, 4, 12) * unit, int(r, 4, 12) * unit, int(r, 4, 12) * unit];
      const t = v[0] + v[1] + v[2];
      return q("M", `반별 안경 쓴 학생 수를 막대그래프로 나타냈습니다. 세로 눈금 한 칸은 2명이고, 1반 막대는 ${v[0] / 2}칸, 2반 막대는 ${v[1] / 2}칸, 3반 막대는 ${v[2] / 2}칸입니다. 세 반의 안경 쓴 학생은 모두 몇 명인가요?`, `${t}명`, [`${t / 2}명`, `${t + 2}명`, `${t * 2}명`, `${t - 2}명`], `한 칸이 2명이므로 1반 ${v[0]}명, 2반 ${v[1]}명, 3반 ${v[2]}명이에요. 모두 ${v[0]} + ${v[1]} + ${v[2]} = ${t}(명)입니다.`);
    },
  ],
  H: [
    (r) => {
      const unit = pick(r, [2, 5]);
      const a = int(r, 5, 12), b = int(r, 2, a - 1);
      const diff = (a - b) * unit;
      return q("H", `막대그래프에서 세로 눈금 한 칸은 ${unit}권입니다. 동화책 막대는 ${a}칸, 과학책 막대는 ${b}칸일 때, 동화책은 과학책보다 몇 권 더 많은가요?`, `${diff}권`, [`${a - b}권`, `${(a + b) * unit}권`, `${diff + unit}권`, `${a * unit}권`], `두 막대의 차이는 ${a} - ${b} = ${a - b}칸이에요. 한 칸이 ${unit}권이므로 ${a - b} × ${unit} = ${diff}(권) 더 많아요.`);
    },
    (r) => {
      const total = int(r, 6, 10) * 5;
      const a = int(r, 1, 3) * 5, b = int(r, 1, 3) * 5, c = int(r, 1, 2) * 5;
      const d = total - a - b - c;
      if (d <= 0) return q("H", "막대그래프의 세로 눈금 한 칸이 5명일 때, 25명을 나타내려면 막대를 몇 칸 그려야 하나요?", "5칸", ["25칸", "10칸", "20칸"], "25 ÷ 5 = 5이므로 5칸을 그려요.");
      return q("H", `${total}명이 좋아하는 운동을 조사했습니다. 축구 ${a}명, 야구 ${b}명, 수영 ${c}명이고 나머지는 모두 줄넘기입니다. 세로 눈금 한 칸이 5명인 막대그래프에서 줄넘기 막대는 몇 칸으로 그려야 하나요?`, `${d / 5}칸`, [`${d}칸`, `${d / 5 + 1}칸`, `${total / 5}칸`, `${(a + b + c) / 5}칸`], `줄넘기는 ${total} - ${a} - ${b} - ${c} = ${d}(명)이에요. 한 칸이 5명이므로 ${d} ÷ 5 = ${d / 5}(칸)입니다.`);
    },
  ],
};

const g4t1u6: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 3, 40), step = int(r, 2, 15);
      const seq = [0, 1, 2, 3].map((i) => a + step * i);
      return q("E", `규칙에 따라 수를 늘어놓았습니다. □에 알맞은 수는 얼마인가요?\n\n${seq.join(", ")}, □`, a + step * 4, [a + step * 4 + 1, a + step * 5, a + step * 3 + 1, a + step * 4 - step + 2], `${step}씩 커지는 규칙이에요. ${seq[3]} + ${step} = ${a + step * 4}입니다.`);
    },
    (r) => {
      const a = int(r, 300, 900), step = pick(r, [100, 1000, 10]);
      const seq = [0, 1, 2, 3].map((i) => a + step * 5 - step * i);
      return q("E", `규칙에 따라 수를 늘어놓았습니다. □에 알맞은 수는 얼마인가요?\n\n${seq.join(", ")}, □`, a + step, [a + step * 2, a, a + step + 1, a - step > 0 ? a - step : a + step * 3], `${step}씩 작아지는 규칙이에요. ${seq[3]} - ${step} = ${a + step}입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 1, 5), m = pick(r, [2, 3]);
      const seq = [0, 1, 2, 3].map((i) => a * m ** i);
      return q("M", `규칙에 따라 수를 늘어놓았습니다. □에 알맞은 수는 얼마인가요?\n\n${seq.join(", ")}, □`, a * m ** 4, [seq[3] + (seq[3] - seq[2]), a * m ** 4 + m, seq[3] * (m + 1), a * m ** 5], `앞의 수에 ${m}을 곱하는 규칙이에요. ${seq[3]} × ${m} = ${a * m ** 4}입니다.`);
    },
    (r) => {
      const k = int(r, 2, 6);
      return q("M", `계산식의 규칙을 찾아 □에 알맞은 식을 고르세요.\n\n${k}00 + ${k}00 = ${k * 2}00\n${k}00 + ${k + 1}00 = ${k * 2 + 1}00\n${k}00 + ${k + 2}00 = ${k * 2 + 2}00\n□`, `${k}00 + ${k + 3}00 = ${k * 2 + 3}00`, [`${k}00 + ${k + 3}00 = ${k * 2 + 2}00`, `${k + 1}00 + ${k + 3}00 = ${k * 2 + 3}00`, `${k}00 + ${k + 4}00 = ${k * 2 + 3}00`], `더하는 수가 100씩 커지면 합도 100씩 커져요. 다음 식은 ${k}00 + ${k + 3}00 = ${k * 2 + 3}00입니다.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 2, 9), step = int(r, 3, 8), n = int(r, 8, 12);
      const v = a + step * (n - 1);
      return q("H", `${a}부터 시작하여 ${step}씩 커지는 규칙으로 수를 늘어놓을 때, ${n}번째 수는 얼마인가요?`, v, [a + step * n, v - 1, a * step * n > 999 ? v + step * 2 : a * n, v + 1], `첫 번째 수에서 ${step}을 ${n - 1}번 더하면 ${n}번째 수예요. ${a} + ${step} × ${n - 1} = ${v}입니다.`);
    },
    (r) => {
      const n = int(r, 4, 7);
      const tri = (k: number) => (k * (k + 1)) / 2;
      return q("H", `바둑돌을 첫째에 1개, 둘째에 3개, 셋째에 6개, 넷째에 10개처럼 삼각형 모양으로 놓았습니다. 같은 규칙으로 ${n + 1}째에 놓을 바둑돌은 몇 개인가요?`, `${tri(n + 1)}개`, [`${tri(n)}개`, `${tri(n + 2)}개`, `${tri(n + 1) + 1}개`, `${(n + 1) * 3}개`], `늘어나는 개수가 2, 3, 4, …로 1씩 커져요. 1 + 2 + … + ${n + 1} = ${tri(n + 1)}이므로 ${tri(n + 1)}개입니다.`);
    },
    (r) => {
      const k = pick(r, [11, 101]);
      const a = int(r, 2, 4);
      return q("H", `계산식의 규칙을 찾아 □에 알맞은 수를 구하세요.\n\n${k} × ${a} = ${k * a}\n${k} × ${a + 1} = ${k * (a + 1)}\n${k} × ${a + 2} = ${k * (a + 2)}\n${k} × ${a + 4} = □`, k * (a + 4), [k * (a + 3), k * (a + 4) + 1, k * (a + 5), k * (a + 4) - 10], `${k}에 곱하는 수가 1 커질 때마다 곱은 ${k}씩 커져요. ${k} × ${a + 4} = ${k * (a + 4)}입니다.`);
    },
  ],
};

// ══════════════════════════════════════════════════════════
// 4학년 2학기
// ══════════════════════════════════════════════════════════

const g4t2u1: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const den = int(r, 5, 12), a = int(r, 1, den - 2), b = int(r, 1, den - 1 - a);
      const s = a + b;
      return q("E", `${a}/${den} + ${b}/${den} = □`, `${s}/${den}`, [`${s}/${den * 2}`, `${a * b}/${den}`, `${s + 1}/${den}`, `${s}/${den + 1}`], `분모가 같은 분수의 덧셈은 분모는 그대로 두고 분자끼리 더해요. ${a} + ${b} = ${s}이므로 ${s}/${den}입니다.`);
    },
    (r) => {
      const den = int(r, 5, 12), a = int(r, 3, den - 1), b = int(r, 1, a - 1);
      return q("E", `${a}/${den} - ${b}/${den} = □`, `${a - b}/${den}`, [`${a - b}/0`, `${a + b}/${den}`, `${a - b + 1}/${den}`, `${a - b}/${den - 1}`].filter((x) => !x.endsWith("/0")), `분모는 그대로 두고 분자끼리 빼요. ${a} - ${b} = ${a - b}이므로 ${a - b}/${den}입니다.`);
    },
  ],
  M: [
    (r) => {
      const den = int(r, 4, 9), a = int(r, 1, den - 1), b = int(r, den - a + 1 > den - 1 ? den - 1 : den - a + 1, den - 1);
      const w1 = int(r, 1, 3), w2 = int(r, 1, 3);
      const tot = (w1 + w2) * den + a + b;
      return q("M", `${frac(w1 * den + a, den)} + ${frac(w2 * den + b, den)} = □`, frac(tot, den), [`${w1 + w2}${gwa(w1 + w2)} ${a + b}/${den}`, frac(tot + den, den), frac(tot - 1, den), frac(tot + 1, den)], `자연수끼리 ${w1} + ${w2} = ${w1 + w2}, 분수끼리 ${a}/${den} + ${b}/${den} = ${a + b}/${den}이에요. ${a + b}/${den} = ${frac(a + b, den)}이므로 합은 ${frac(tot, den)}입니다.`);
    },
    (r) => {
      const den = int(r, 3, 9), w = int(r, 2, 5), b = int(r, 1, den - 1);
      const tot = w * den - b;
      return q("M", `${w} - ${b}/${den} = □`, frac(tot, den), [frac(tot + den, den), `${w - 1}${gwa(w - 1)} ${b}/${den}`, frac(tot - 1, den), `${w}${gwa(w)} ${den - b}/${den}`, frac(tot + 1, den), frac(tot - 2, den)], `${w}에서 1을 분수로 바꾸면 ${w - 1}${gwa(w - 1)} ${den}/${den}이에요. ${den}/${den} - ${b}/${den} = ${den - b}/${den}이므로 답은 ${frac(tot, den)}입니다.`);
    },
  ],
  H: [
    (r) => {
      const den = int(r, 4, 9), a = int(r, 1, den - 2), b = int(r, a + 1, den - 1);
      const w1 = int(r, 3, 6), w2 = int(r, 1, w1 - 1);
      const tot = (w1 * den + a) - (w2 * den + b);
      return q("H", `${frac(w1 * den + a, den)} - ${frac(w2 * den + b, den)} = □`, frac(tot, den), [`${w1 - w2}${gwa(w1 - w2)} ${b - a}/${den}`, frac(tot + den, den), frac(tot + 1, den), frac(tot - 1, den)], `${a}/${den}에서 ${b}/${den}${eul(b)} 뺄 수 없으므로 자연수에서 1을 받아내려요. ${frac(w1 * den + a, den)} = ${w1 - 1}${gwa(w1 - 1)} ${den + a}/${den}. 자연수끼리 ${w1 - 1} - ${w2} = ${w1 - 1 - w2}, 분수끼리 ${den + a}/${den} - ${b}/${den} = ${den + a - b}/${den}. 답은 ${frac(tot, den)}입니다.`);
    },
    (r) => {
      const den = int(r, 5, 10), a = int(r, 2, den - 1), b = int(r, 1, den - 1);
      const w = int(r, 2, 4);
      const left = w * den - a - b;
      if (left <= 0) return q("H", "끈 3m 중 4/5m를 사용했습니다. 남은 끈은 몇 m인가요?", "2와 1/5m", ["3과 1/5m", "2와 4/5m", "1과 1/5m"], "3 - 4/5 = 2와 5/5 - 4/5 = 2와 1/5이므로 2와 1/5m입니다.");
      return q("H", `리본 ${w}m 중에서 ${a}/${den}m를 선물 포장에 쓰고, ${b}/${den}m를 머리끈으로 썼습니다. 남은 리본은 몇 m인가요?`, `${frac(left, den)}m`, [`${frac(a + b, den)}m`, `${frac(left + den, den)}m`, `${frac(left + 1, den)}m`, `${frac(left - 1 > 0 ? left - 1 : left + 2, den)}m`], `쓴 리본은 ${a}/${den} + ${b}/${den} = ${frac(a + b, den)}(m)예요. ${w} - ${frac(a + b, den)} = ${frac(left, den)}이므로 남은 리본은 ${frac(left, den)}m입니다.`);
    },
  ],
};

const g4t2u2Fixed: Item[] = [
  { l: "E", s: "세 변의 길이가 모두 같은 삼각형을 무엇이라고 하나요?", a: "정삼각형", d: ["직각삼각형", "둔각삼각형", "예각삼각형"], e: "세 변의 길이가 같은 삼각형은 정삼각형이에요. 정삼각형은 두 변의 길이도 같으므로 이등변삼각형이기도 해요." },
  { l: "M", s: "다음 중 옳은 설명은 무엇인가요?", a: "정삼각형은 이등변삼각형이라고 할 수 있다.", d: ["이등변삼각형은 모두 정삼각형이다.", "둔각삼각형에는 둔각이 두 개 있다.", "직각삼각형은 예각삼각형이라고 할 수 있다."], e: "정삼각형은 두 변의 길이가 같다는 조건도 만족하므로 이등변삼각형이에요. 하지만 이등변삼각형이 모두 정삼각형인 것은 아니에요." },
  { l: "H", s: "세 각이 각각 40°, 60°, 80°인 삼각형은 각의 크기에 따라 무엇이라고 하나요?", a: "예각삼각형", d: ["직각삼각형", "둔각삼각형", "이등변삼각형"], e: "세 각이 모두 예각(90°보다 작은 각)인 삼각형은 예각삼각형이에요. 세 각의 크기가 모두 다르므로 이등변삼각형은 아니에요." },
];
const g4t2u2: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 3, 15);
      return q("E", `한 변의 길이가 ${a}cm인 정삼각형의 세 변의 길이의 합은 몇 cm인가요?`, `${a * 3}cm`, [`${a * 2}cm`, `${a * 4}cm`, `${a + 3}cm`], `정삼각형은 세 변의 길이가 같아요. ${a} × 3 = ${a * 3}이므로 ${a * 3}cm입니다.`);
    },
    (r) => {
      const ang = pick(r, [95, 100, 110, 120, 130]);
      const b = int(r, 20, 180 - ang - 20);
      const c = 180 - ang - b;
      return q("E", `세 각이 ${ang}°, ${b}°, ${c}°인 삼각형은 각의 크기에 따라 무엇이라고 하나요?`, "둔각삼각형", ["예각삼각형", "직각삼각형", "정삼각형"], `한 각이 ${ang}°로 둔각이므로 둔각삼각형이에요.`);
    },
  ],
  M: [
    (r) => {
      const base = int(r, 20, 75);
      const top = 180 - base * 2;
      return q("M", `이등변삼각형에서 크기가 같은 두 각이 각각 ${base}°입니다. 나머지 한 각은 몇 도인가요?`, `${top}°`, [`${180 - base}°`, `${base}°`, `${top + 10}°`, `${90 - base > 0 ? 90 - base : top - 10}°`], `삼각형의 세 각의 합은 180°예요. 180 - ${base} - ${base} = ${top}이므로 ${top}°입니다.`);
    },
    (r) => {
      const same = int(r, 5, 12), other = int(r, 3, same * 2 - 1);
      if (other === same) return q("M", "정삼각형의 한 각은 몇 도인가요?", "60°", ["90°", "45°", "180°"], "정삼각형은 세 각의 크기가 같아요. 180 ÷ 3 = 60이므로 60°입니다.");
      return q("M", `두 변의 길이가 각각 ${same}cm이고 나머지 한 변이 ${other}cm인 이등변삼각형의 세 변의 길이의 합은 몇 cm인가요?`, `${same * 2 + other}cm`, [`${same + other * 2}cm`, `${same + other}cm`, `${same * 3}cm`, `${same * 2 + other + 1}cm`], `${same} + ${same} + ${other} = ${same * 2 + other}이므로 ${same * 2 + other}cm입니다.`);
    },
  ],
  H: [
    (r) => {
      const top = pick(r, [20, 40, 60, 80, 100, 120]);
      const base = (180 - top) / 2;
      return q("H", `이등변삼각형에서 길이가 같은 두 변 사이의 각이 ${top}°입니다. 나머지 두 각 중 한 각은 몇 도인가요?`, `${base}°`, [`${180 - top}°`, `${top}°`, `${base + 10}°`, `${90 - top / 2 + 20}°`], `나머지 두 각은 크기가 같고 합이 180 - ${top} = ${180 - top}°예요. ${180 - top} ÷ 2 = ${base}이므로 ${base}°입니다.`);
    },
    (r) => {
      const side = int(r, 4, 12);
      const total = side * 3;
      return q("H", `철사 ${total}cm를 남김없이 사용하여 정삼각형 한 개를 만들었습니다. 이 정삼각형의 한 변의 길이는 몇 cm인가요?`, `${side}cm`, [`${total / 3 + 3}cm`, `${total}cm`, `${side * 2}cm`, `${side - 1}cm`], `정삼각형은 세 변의 길이가 같아요. ${total} ÷ 3 = ${side}이므로 ${side}cm입니다.`);
    },
  ],
};

const g4t2u3: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const a = int(r, 11, 89), b = int(r, 11, 99 - a);
      return q("E", `${dec(a * 10)} + ${dec(b * 10)} = □`, dec((a + b) * 10), [dec((a + b) * 10 + 10), dec(a + b), String(a + b), dec((a + b) * 10 + 100)], `소수점끼리 맞추어 같은 자리끼리 더해요. ${dec(a * 10)} + ${dec(b * 10)} = ${dec((a + b) * 10)}입니다.`);
    },
    (r) => {
      const a = int(r, 1, 9), b = int(r, 1, 9);
      const v = a * 100 + b;
      return q("E", `1이 ${a}개, 0.01이 ${b}개인 수는 얼마인가요?`, dec(v), [dec(a * 100 + b * 10), `${a}${b}`, dec(a * 10 + b), dec(v + 100)], `1이 ${a}개면 ${a}, 0.01이 ${b}개면 ${dec(b)}이에요. 합하면 ${dec(v)}입니다.`);
    },
  ],
  M: [
    (r) => {
      const a = int(r, 120, 890), b = int(r, 105, 890);
      const s = a + b;
      return q("M", `${dec(a)} + ${dec(b)} = □`, dec(s), [dec(s + 10), dec(s - 100), dec(s + 1), dec(s * 10)], `소수점끼리 맞추고 소수 둘째 자리부터 더해요. 받아올림에 주의하면 ${dec(a)} + ${dec(b)} = ${dec(s)}입니다.`);
    },
    (r) => {
      const a = int(r, 400, 950), b = int(r, 105, a - 50);
      const s = a - b;
      return q("M", `${dec(a)} - ${dec(b)} = □`, dec(s), [dec(s + 10), dec(s - 1), dec(s + 100), dec(a + b)], `소수점끼리 맞추어 같은 자리끼리 빼요. 빼지 못하면 윗자리에서 받아내림해요. ${dec(a)} - ${dec(b)} = ${dec(s)}입니다.`);
    },
  ],
  H: [
    (r) => {
      const a = int(r, 120, 260), b = int(r, 55, 150);
      const s = a + b;
      return q("H", `${nameNeun(pick(r, NAMES))} 어제 ${dec(a)}km를 걷고, 오늘은 어제보다 ${dec(b)}km 더 걸었습니다. 이틀 동안 걸은 거리는 모두 몇 km인가요?`, `${dec(a * 2 + b)}km`, [`${dec(s)}km`, `${dec(a + b * 2)}km`, `${dec(a * 2 + b + 10)}km`, `${dec(a * 2)}km`], `오늘 걸은 거리는 ${dec(a)} + ${dec(b)} = ${dec(s)}(km)예요. 이틀 동안은 ${dec(a)} + ${dec(s)} = ${dec(a * 2 + b)}(km)입니다.`);
    },
    (r) => {
      const tot = int(r, 2, 4) * 100, a = int(r, 35, 95), b = int(r, 25, 80);
      const left = tot - a - b;
      return q("H", `우유 ${dec(tot)}L 중에서 동생이 ${dec(a)}L, 형이 ${dec(b)}L를 마셨습니다. 남은 우유는 몇 L인가요?`, `${dec(left)}L`, [`${dec(a + b)}L`, `${dec(left + 10)}L`, `${dec(left - 1)}L`, `${dec(tot - a)}L`], `마신 우유는 ${dec(a)} + ${dec(b)} = ${dec(a + b)}(L)예요. ${dec(tot)} - ${dec(a + b)} = ${dec(left)}이므로 ${dec(left)}L가 남았어요.`);
    },
  ],
};

const g4t2u4Fixed: Item[] = [
  { l: "E", s: "두 직선이 만나서 이루는 각이 직각일 때, 두 직선은 서로 어떤 관계인가요?", a: "수직", d: ["평행", "대각선", "평행선 사이의 거리"], e: "두 직선이 만나서 이루는 각이 직각이면 두 직선은 서로 수직이에요." },
  { l: "E", s: "서로 만나지 않는 두 직선을 무엇이라고 하나요?", a: "평행선", d: ["수선", "대각선", "반직선"], e: "한 직선에 수직인 두 직선처럼 서로 만나지 않는 두 직선을 평행선이라고 해요." },
  { l: "E", s: "평행한 변이 한 쌍이라도 있는 사각형을 무엇이라고 하나요?", a: "사다리꼴", d: ["마름모", "정사각형", "직사각형"], e: "평행한 변이 한 쌍이라도 있으면 사다리꼴이에요." },
  { l: "M", s: "네 변의 길이가 모두 같은 사각형을 무엇이라고 하나요?", a: "마름모", d: ["사다리꼴", "직사각형", "평행사변형"], e: "네 변의 길이가 모두 같은 사각형은 마름모예요. 정사각형은 네 각까지 모두 직각인 마름모예요." },
  { l: "M", s: "다음 중 평행사변형에 대한 설명으로 옳지 않은 것은 무엇인가요?", a: "네 각이 항상 모두 직각이다.", d: ["마주 보는 두 쌍의 변이 서로 평행하다.", "마주 보는 두 변의 길이가 같다.", "마주 보는 두 각의 크기가 같다."], e: "평행사변형은 마주 보는 두 쌍의 변이 평행하고, 마주 보는 변의 길이와 각의 크기가 같아요. 네 각이 항상 직각인 것은 아니에요." },
  { l: "H", s: "다음 중 사다리꼴, 평행사변형, 마름모, 직사각형이라고 모두 부를 수 있는 사각형은 무엇인가요?", a: "정사각형", d: ["사다리꼴", "평행사변형", "마름모"], e: "정사각형은 평행한 변이 있고(사다리꼴), 마주 보는 두 쌍의 변이 평행하며(평행사변형), 네 변이 같고(마름모), 네 각이 직각(직사각형)이에요." },
  { l: "H", s: "다음 중 항상 옳은 설명은 무엇인가요?", a: "마름모는 평행사변형이다.", d: ["평행사변형은 마름모이다.", "사다리꼴은 평행사변형이다.", "직사각형은 마름모이다."], e: "마름모는 마주 보는 두 쌍의 변이 평행하므로 항상 평행사변형이에요. 나머지는 성립하지 않는 경우가 있어요." },
];
// 난이도별 목표 수와 상관없이 뒤에 덧붙이는 손으로 쓴 문항
const g4t2u4Extra: Item[] = [
  { l: "E", s: "🚂 기찻길의 두 레일처럼 아무리 길게 늘여도 서로 만나지 않는 두 직선을 무엇이라고 하나요?", a: "평행선", d: ["수선", "대각선", "꼭짓점"], e: "서로 만나지 않는 두 직선을 평행선이라고 해요." },
  { l: "E", s: "마주 보는 두 쌍의 변이 서로 평행한 사각형을 무엇이라고 하나요?", a: "평행사변형", d: ["사다리꼴", "삼각형", "오각형"], e: "마주 보는 두 쌍의 변이 서로 평행한 사각형은 평행사변형이에요." },
  { l: "E", s: "🕵️ 도형 탐정! 나는 네 각이 모두 직각이고, 네 변의 길이가 모두 같아요. 나는 어떤 사각형일까요?", a: "정사각형", d: ["마름모", "사다리꼴", "평행사변형"], e: "네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은 정사각형이에요." },
];
const g4t2u4: Record<Level, Tpl[]> = {
  E: [],
  M: [
    (r) => {
      const a = int(r, 50, 130);
      return q("M", `평행사변형에서 한 각의 크기가 ${a}°입니다. 이 각과 이웃한 각의 크기는 몇 도인가요?`, `${180 - a}°`, [`${a}°`, `${360 - a}°`, `${90 - a > 0 ? 90 - a : 190 - a}°`, `${180 - a + 10}°`], `평행사변형에서 이웃한 두 각의 크기의 합은 180°예요. 180 - ${a} = ${180 - a}이므로 ${180 - a}°입니다.`);
    },
    (r) => {
      const a = int(r, 4, 15);
      return q("M", `한 변의 길이가 ${a}cm인 마름모의 네 변의 길이의 합은 몇 cm인가요?`, `${a * 4}cm`, [`${a * 2}cm`, `${a * 3}cm`, `${a + 4}cm`], `마름모는 네 변의 길이가 모두 같아요. ${a} × 4 = ${a * 4}이므로 ${a * 4}cm입니다.`);
    },
  ],
  H: [
    (r) => {
      const w = int(r, 6, 15), h = int(r, 3, w - 1);
      return q("H", `평행사변형의 한 변은 ${w}cm이고, 이웃한 다른 한 변은 ${h}cm입니다. 이 평행사변형의 네 변의 길이의 합은 몇 cm인가요?`, `${(w + h) * 2}cm`, [`${w + h}cm`, `${w * 2 + h}cm`, `${w * 4}cm`, `${(w + h) * 2 + 2}cm`], `평행사변형은 마주 보는 두 변의 길이가 같아요. (${w} + ${h}) × 2 = ${(w + h) * 2}이므로 ${(w + h) * 2}cm입니다.`);
    },
    (r) => {
      const a = int(r, 55, 80);
      return q("H", `마름모의 한 각이 ${a}°입니다. 이 각과 마주 보는 각과 이웃한 각의 크기를 차례로 쓰면 무엇인가요?`, `${a}°, ${180 - a}°`, [`${180 - a}°, ${a}°`, `${a}°, ${a}°`, `${90 - a + 90}°, ${a}°`, `${a}°, ${360 - a}°`], `마름모는 평행사변형이므로 마주 보는 각은 같고(${a}°), 이웃한 두 각의 합은 180°예요. 180 - ${a} = ${180 - a}이므로 ${a}°, ${180 - a}°입니다.`);
    },
  ],
};

const g4t2u5: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const t = [int(r, 5, 9), 0, 0, 0, 0];
      for (let i = 1; i < 5; i++) t[i] = t[i - 1] + int(r, 1, 4);
      return q("E", `어느 날 교실의 온도를 1시간마다 재어 꺾은선그래프로 나타냈습니다.\n\n오전 9시 ${t[0]}도, 10시 ${t[1]}도, 11시 ${t[2]}도, 낮 12시 ${t[3]}도, 오후 1시 ${t[4]}도\n\n온도는 시간이 지날수록 어떻게 변했나요?`, "계속 올라갔다", ["계속 내려갔다", "변하지 않았다", "올라갔다가 내려갔다"], `${t.join("도 → ")}도로 온도가 계속 올라갔어요. 꺾은선이 오른쪽 위로 계속 올라가요.`);
    },
  ],
  M: [
    (r) => {
      const t = [int(r, 4, 9), 0, 0, 0, 0];
      const inc = [int(r, 1, 3), int(r, 1, 3), int(r, 1, 3), int(r, 1, 3)];
      const big = int(r, 0, 3);
      inc[big] = 6;
      for (let i = 1; i < 5; i++) t[i] = t[i - 1] + inc[i - 1];
      const labels = ["오전 9시", "오전 10시", "오전 11시", "낮 12시", "오후 1시"];
      return q("M", `운동장의 기온을 조사한 꺾은선그래프의 내용입니다.\n\n${labels.map((l, i) => `${l} ${t[i]}도`).join(", ")}\n\n기온이 가장 많이 오른 때는 언제와 언제 사이인가요?`, `${labels[big]}와 ${labels[big + 1]} 사이`, [0, 1, 2, 3].filter((i) => i !== big).map((i) => `${labels[i]}와 ${labels[i + 1]} 사이`), `각 구간의 변화를 계산하면 ${inc.join("도, ")}도예요. ${labels[big]}와 ${labels[big + 1]} 사이에 6도로 가장 많이 올랐어요. 꺾은선이 가장 많이 기울어진 곳이에요.`);
    },
    (r) => {
      const a = int(r, 3, 15) * 2, b = a + int(r, 2, 6) * 2;
      const mid = (a + b) / 2;
      return q("M", `해바라기의 키를 매주 월요일에 재어 꺾은선그래프로 나타냈습니다. 첫째 주 월요일에 ${a}cm, 둘째 주 월요일에 ${b}cm였다면, 그 사이 목요일쯤의 키는 약 몇 cm였다고 예상할 수 있나요?`, `약 ${mid}cm`, [`약 ${a}cm`, `약 ${b}cm`, `약 ${a + b}cm`, `약 ${mid + 2}cm`], `목요일은 두 월요일의 중간쯤이에요. 꺾은선에서 두 점의 가운데 값을 읽으면 (${a} + ${b}) ÷ 2 = ${mid}, 약 ${mid}cm입니다.`);
    },
  ],
  H: [
    (r) => {
      const v = [int(r, 120, 160), 0, 0, 0];
      const ch = [int(r, -15, 25), int(r, -15, 25), int(r, -15, 25)];
      for (let i = 1; i < 4; i++) v[i] = v[i - 1] + ch[i - 1];
      const diff = v[3] - v[0];
      if (diff === 0) v[3] += 7;
      const d2 = v[3] - v[0];
      return q("H", `어느 가게의 월별 아이스크림 판매량을 꺾은선그래프로 나타냈습니다.\n\n3월 ${v[0]}개, 4월 ${v[1]}개, 5월 ${v[2]}개, 6월 ${v[3]}개\n\n3월과 6월의 판매량은 몇 개 차이가 나나요?`, `${Math.abs(d2)}개`, [`${Math.abs(d2) + 10}개`, `${v[3]}개`, `${Math.abs(v[2] - v[0]) === Math.abs(d2) ? Math.abs(d2) + 5 : Math.abs(v[2] - v[0])}개`, `${Math.abs(d2) + 1}개`], `${Math.max(v[0], v[3])} - ${Math.min(v[0], v[3])} = ${Math.abs(d2)}이므로 ${Math.abs(d2)}개 차이가 나요.`);
    },
    (r) => {
      const v = [int(r, 20, 35), 0, 0, 0, 0];
      const days = ["월요일", "화요일", "수요일", "목요일", "금요일"];
      const ch = [int(r, 2, 6), -int(r, 2, 6), int(r, 2, 6), int(r, 7, 9)];
      for (let i = 1; i < 5; i++) v[i] = v[i - 1] + ch[i - 1];
      return q("H", `도서관을 찾은 학생 수를 요일별로 조사하여 꺾은선그래프로 나타냈습니다.\n\n${days.map((d, i) => `${d} ${v[i]}명`).join(", ")}\n\n전날보다 학생 수가 줄어든 요일은 언제인가요?`, "수요일", ["화요일", "목요일", "금요일"], `화요일 ${v[1]}명에서 수요일 ${v[2]}명으로 ${-ch[1]}명 줄었어요. 나머지 요일은 모두 전날보다 늘었어요.`);
    },
  ],
};

const POLY = ["삼각형", "사각형", "오각형", "육각형", "칠각형", "팔각형", "구각형", "십각형"];
const g4t2u6Fixed: Item[] = [
  { l: "E", s: "선분으로만 둘러싸인 도형을 무엇이라고 하나요?", a: "다각형", d: ["원", "곡선", "반직선"], e: "선분으로만 둘러싸인 도형을 다각형이라고 해요. 원처럼 굽은 선이 있으면 다각형이 아니에요." },
  { l: "M", s: "변의 길이가 모두 같고, 각의 크기가 모두 같은 다각형을 무엇이라고 하나요?", a: "정다각형", d: ["마름모", "평행사변형", "사다리꼴"], e: "변의 길이와 각의 크기가 모두 같은 다각형을 정다각형이라고 해요. 마름모는 변의 길이는 같지만 각의 크기가 다를 수 있어요." },
  { l: "H", s: "다음 중 대각선을 그을 수 없는 다각형은 무엇인가요?", a: "삼각형", d: ["사각형", "오각형", "육각형"], e: "대각선은 서로 이웃하지 않는 두 꼭짓점을 이은 선분이에요. 삼각형은 모든 꼭짓점이 서로 이웃해서 대각선을 그을 수 없어요." },
];
const g4t2u6Extra: Item[] = [
  { l: "M", s: "🐝 벌집 모양처럼 변이 6개이고 변의 길이와 각의 크기가 모두 같은 도형을 무엇이라고 하나요?", a: "정육각형", d: ["정오각형", "정팔각형", "육각뿔"], e: "변이 6개이고 변의 길이와 각의 크기가 모두 같으면 정육각형이에요." },
];
const g4t2u6: Record<Level, Tpl[]> = {
  E: [
    (r) => {
      const n = int(r, 5, 10);
      return q("E", `${POLY[n - 3]}의 변은 몇 개인가요?`, `${n}개`, [`${n - 1}개`, `${n + 1}개`, `${n * 2}개`], `${POLY[n - 3]}은 변이 ${n}개, 꼭짓점도 ${n}개인 다각형이에요.`);
    },
    (r) => {
      const n = int(r, 5, 10), a = int(r, 3, 12);
      return q("E", `한 변의 길이가 ${a}cm인 정${POLY[n - 3]}의 모든 변의 길이의 합은 몇 cm인가요?`, `${a * n}cm`, [`${a * (n - 1)}cm`, `${a * (n + 1)}cm`, `${a + n}cm`], `정${POLY[n - 3]}은 변 ${n}개의 길이가 모두 같아요. ${a} × ${n} = ${a * n}이므로 ${a * n}cm입니다.`);
    },
  ],
  M: [
    (r) => {
      const n = int(r, 4, 8);
      const dg = (n * (n - 3)) / 2;
      return q("M", `${POLY[n - 3]}에 그을 수 있는 대각선은 모두 몇 개인가요?`, `${dg}개`, [`${n * (n - 3)}개`, `${n}개`, `${dg + 1}개`, `${n - 3}개`], `한 꼭짓점에서 그을 수 있는 대각선은 ${n} - 3 = ${n - 3}개예요. 꼭짓점 ${n}개에서 그으면 ${n} × ${n - 3} = ${n * (n - 3)}개인데, 한 대각선을 두 번씩 센 것이므로 2로 나누어 ${dg}개입니다.`);
    },
  ],
  H: [
    (r) => {
      const n = int(r, 5, 9), a = int(r, 3, 9);
      const total = n * a;
      return q("H", `모든 변의 길이의 합이 ${total}cm인 정${POLY[n - 3]}이 있습니다. 이 도형의 한 변의 길이는 몇 cm인가요?`, `${a}cm`, [`${a + 1}cm`, `${total / (n - 1) === Math.floor(total / (n - 1)) ? total / (n - 1) : a + 2}cm`, `${n}cm`, `${a - 1}cm`], `정${POLY[n - 3]}은 변이 ${n}개이고 길이가 모두 같아요. ${total} ÷ ${n} = ${a}이므로 ${a}cm입니다.`);
    },
    (r) => {
      const n = int(r, 6, 8);
      const from = n - 3;
      return q("H", `${POLY[n - 3]}의 한 꼭짓점에서 그을 수 있는 대각선은 몇 개인가요?`, `${from}개`, [`${n - 1}개`, `${n - 2}개`, `${(n * (n - 3)) / 2}개`], `한 꼭짓점에서는 자기 자신과 이웃한 두 꼭짓점을 뺀 나머지 꼭짓점으로만 대각선을 그을 수 있어요. ${n} - 3 = ${from}이므로 ${from}개입니다.`);
    },
  ],
};

// ══════════════════════════════════════════════════════════
// 조립
// ══════════════════════════════════════════════════════════

type UnitDef = { tpl: Record<Level, Tpl[]>; fixed?: Item[]; extra?: Item[] };
const UNITS: Record<number, Record<string, UnitDef>> = {
  3: {
    "1-1": { tpl: g3t1u1 }, "1-2": { tpl: g3t1u2, fixed: g3t1u2Fixed }, "1-3": { tpl: g3t1u3 },
    "1-4": { tpl: g3t1u4 }, "1-5": { tpl: g3t1u5 }, "1-6": { tpl: g3t1u6, fixed: g3t1u6Fixed },
    "2-1": { tpl: g3t2u1 }, "2-2": { tpl: g3t2u2 }, "2-3": { tpl: g3t2u3, fixed: g3t2u3Fixed },
    "2-4": { tpl: g3t2u4 }, "2-5": { tpl: g3t2u5 }, "2-6": { tpl: g3t2u6 },
  },
  4: {
    "1-1": { tpl: g4t1u1 }, "1-2": { tpl: g4t1u2 }, "1-3": { tpl: g4t1u3 },
    "1-4": { tpl: g4t1u4, fixed: g4t1u4Fixed }, "1-5": { tpl: g4t1u5 }, "1-6": { tpl: g4t1u6 },
    "2-1": { tpl: g4t2u1 }, "2-2": { tpl: g4t2u2, fixed: g4t2u2Fixed }, "2-3": { tpl: g4t2u3 },
    "2-4": { tpl: g4t2u4, fixed: g4t2u4Fixed, extra: g4t2u4Extra }, "2-5": { tpl: g4t2u5 }, "2-6": { tpl: g4t2u6, fixed: g4t2u6Fixed, extra: g4t2u6Extra },
  },
};

const TARGET: Record<Level, number> = { E: 6, M: 7, H: 7 };

function buildUnit(grade: number, key: string, def: UnitDef): Item[] {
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

for (const grade of [3, 4]) {
  const units = CURRICULUM["수학"][grade];
  const data: Record<string, Item[]> = {};
  for (const u of units) {
    const key = `${u.term}-${u.order}`;
    const def = UNITS[grade][key];
    if (!def) throw new Error(`정의 없는 단원 ${grade} ${key}`);
    data[key] = buildUnit(grade, key, def);
  }
  const file = join(__dirname, "..", "src", "data", "practice", `수학-${grade}.json`);
  writeFileSync(file, JSON.stringify(data, null, 1) + "\n", "utf8");
  const n = Object.values(data).reduce((s, a) => s + a.length, 0);
  console.log(`[generate-practice-math] 수학-${grade}.json: 단원 ${units.length}개, ${n}문항`);
}
