/**
 * 공개 연습 문제 은행 검증 — DB·AI API 불필요.
 * 실행: npm run verify:practice-bank   (옵션 --min=8 : 단원당 최소 문항 수, --report : 단원별 표 출력)
 *
 * 검사 항목
 *  - 형식: 지시문·정답·해설 비어 있지 않음, 오답 정확히 3개, 난이도 E/M/H
 *  - 보기: 4개 모두 서로 다름(대소문자·띄어쓰기·끝 문장부호 무시), 정답이 오답에 없음, 번호(①, 1.) 붙이지 않음
 *  - 금지 표현: 지시문의 밑줄 친 / 굵게 / 그림을 보고 / 잘 듣고, 보기의 정답 없음 / 모두 정답 / 알 수 없다 …
 *  - 자주 틀리는 맞춤법 (맞춤법 문항 자체는 제외)
 *  - 숫자 뒤 조사 (3로 → 3으로, 4/5이 → 4/5가)
 *  - 중복: 은행 전체(기존 데모 샘플 포함)에서 지시문+정답이 같은 문항
 *  - 수학 재검산: "A ○ B = □" 식과 나눗셈 몫·나머지를 직접 계산해 정답과 비교, 해설에 정답 수 포함
 *  - 수학 범위: 3~4학년에 없는 개념(넓이·비율·평균·약분·통분 등), 3학년 분모 10 초과, 나누어떨어지지 않는 몫 문항
 *  - 균형: 단원마다 쉬움·보통·어려움이 모두 있고 최소 문항 수 이상
 */
import { fixNumberJosa } from "./number-josa";
import { assembleMCQ, validateQuestion } from "../src/lib/ai-shared";
import { SUBJECT_NAMES, type SubjectName } from "../src/lib/curriculum";
import { normalizeAnswer } from "../src/lib/grading";
import { PRACTICE_SOURCES, PRACTICE_UNITS, sanitizeStem, getPracticeIndex, practiceTotal, type RawPracticeItem } from "../src/lib/practice-bank";

const argv = process.argv.slice(2);
const MIN = Number(argv.find((a) => a.startsWith("--min="))?.slice(6) ?? 8);
const REPORT = argv.includes("--report");

const errors: string[] = [];
const warnings: string[] = [];

// 화면에 없는 서식·그림·소리를 가리키는 지시문 (지시문에만 적용)
const STEM_BANNED = [/밑줄\s*친/, /굵게/, /그림을\s*보고/, /잘\s*듣고/, /색칠한/];
// 판단 회피형 보기 (보기에만 적용)
const CHOICE_BANNED = [/^정답\s*없음$/, /모두\s*정답/, /^알\s*수\s*없(다|음)$/, /보기\s*모두/];
const TYPOS: [RegExp, string][] = [
  [/몇일/, "며칠"], [/되요/, "돼요"], [/할께/, "할게"], [/어떻해/, "어떡해"], [/금새/, "금세"],
  [/오랫만/, "오랜만"], [/설겆이/, "설거지"], [/희안/, "희한"], [/역활/, "역할"], [/됬/, "됐"],
  [/않되/, "안 되"], [/일일히/, "일일이"], [/깨끗히/, "깨끗이"], [/곰곰히/, "곰곰이"], [/틈틈히/, "틈틈이"],
  [/번번히/, "번번이"], [/웬지/, "왠지"], [/어의없/, "어이없"], [/문안하/, "무난하"],
  [/[^\n ] {2,}[^\n ]/, "연속 공백 하나로"],
];
const SPELLING_TOPIC = /맞춤법|바르게 (고친|쓴)|틀리게 쓴|잘못 쓴|바른 표기|고쳐 쓴|띄어쓰기/;

function norm(s: string) {
  return normalizeAnswer(s);
}
function stemKey(s: string) {
  return s.replace(/[\s.,!?'"“”‘’·…\-—()（）]/g, "").toLowerCase();
}
function num(s: string): number | null {
  const m = s.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

const MATH_OUT_OF_SCOPE = /넓이|비율|백분율|%|평균|약분|통분|비례|cm²|㎠|원주율|부피|소수의 곱셈|분수의 곱셈/;

function checkMath(where: string, grade: number, q: RawPracticeItem) {
  const text = `${q.s} ${q.a} ${q.d.join(" ")}`;
  if (grade <= 4 && MATH_OUT_OF_SCOPE.test(q.s + q.a + q.d.join(""))) errors.push(`${where}: 3~4학년 범위 밖 개념 (${text.match(MATH_OUT_OF_SCOPE)?.[0]})`);
  if (grade === 3) {
    for (const m of text.matchAll(/(\d+)\s*\/\s*(\d+)/g)) {
      if (Number(m[2]) > 10) errors.push(`${where}: 3학년 분모 10 초과 (${m[0]})`);
    }
  }
  // 정답 수가 해설에 나오는지 (계산 해설 일관성)
  const an = num(q.a);
  if (an !== null && /^\s*-?\d/.test(q.a) && !q.e.replace(/,/g, "").includes(String(an))) {
    errors.push(`${where}: 해설에 정답 수(${an})가 없음`);
  }
  // A ○ B = □ 재검산 (지시문 안의 마지막 식 기준)
  const eq = [...q.s.replace(/,/g, "").matchAll(/(\d+)\s*([+\-×÷])\s*(\d+)\s*=\s*□/g)].pop();
  if (eq) {
    const a = Number(eq[1]), b = Number(eq[3]);
    const v = eq[2] === "+" ? a + b : eq[2] === "-" ? a - b : eq[2] === "×" ? a * b : b === 0 || a % b !== 0 ? NaN : a / b;
    if (Number.isNaN(v)) errors.push(`${where}: 나누어떨어지지 않는 몫 문항 (${eq[0]})`);
    else if (an !== v) errors.push(`${where}: 재검산 불일치 ${eq[0]} → ${v}, 정답 ${q.a}`);
  }
  // 몫과 나머지
  const dm = q.s.replace(/,/g, "").match(/(\d+)\s*÷\s*(\d+)/);
  if (dm && /나머지/.test(q.s) && /몫/.test(q.a) && /나머지/.test(q.a)) {
    const a = Number(dm[1]), b = Number(dm[2]);
    const [qq, rr] = (q.a.replace(/,/g, "").match(/\d+/g) ?? []).map(Number);
    if (qq !== Math.floor(a / b) || rr !== a % b) errors.push(`${where}: 몫·나머지 불일치 ${dm[0]} → ${Math.floor(a / b)}…${a % b}, 정답 ${q.a}`);
  }
  if (dm && !/나머지/.test(q.s) && /몫/.test(q.s) && !/몫을 (분수로|대분수로|소수로|반올림하여)/.test(q.s)) {
    const a = Number(dm[1]), b = Number(dm[2]);
    if (a % b !== 0) errors.push(`${where}: 나누어떨어지지 않는데 몫만 물음 (${dm[0]})`);
  }
}

const seen = new Map<string, string>();
let total = 0;

for (const subject of SUBJECT_NAMES) {
  for (const [gradeKey, sources] of Object.entries(PRACTICE_SOURCES[subject])) {
    const grade = Number(gradeKey);
    const units = PRACTICE_UNITS[subject as SubjectName][grade];
    for (const [src, file] of sources) {
      for (const [key, items] of Object.entries(file)) {
        const [term, order] = key.split("-").map(Number);
        if (!units?.find((u) => u.term === term && u.order === order)) {
          errors.push(`${subject}-${grade} ${src} ${key}: 교육과정에 없는 단원`);
          continue;
        }
        items.forEach((raw, i) => {
          const q: RawPracticeItem = { ...raw, s: sanitizeStem(raw.s) }; // 화면에 보이는 형태로 검사
          total++;
          const where = `${subject}-${grade} ${key} ${src}#${i + 1}`;
          if (!q.s?.trim() || !q.a?.trim() || !q.e?.trim()) errors.push(`${where}: 빈 지시문·정답·해설`);
          if (!Array.isArray(q.d) || q.d.length !== 3) {
            errors.push(`${where}: 오답은 3개여야 함`);
            return;
          }
          if (q.l !== undefined && !["E", "M", "H"].includes(q.l)) errors.push(`${where}: 난이도 l 은 E/M/H`);
          const choices = [q.a, ...q.d];
          if (choices.some((c) => typeof c !== "string" || !c.trim())) errors.push(`${where}: 빈 보기`);
          // 맞춤법·띄어쓰기 문항은 띄어쓰기 차이가 곧 보기 차이이므로 공백을 지우지 않고 비교
          const distinctKey = SPELLING_TOPIC.test(q.s) ? (c: string) => c.trim().replace(/\s+/g, " ") : norm;
          if (new Set(choices.map(distinctKey)).size !== 4) errors.push(`${where}: 보기 중복(정답=오답 포함) ${JSON.stringify(choices)}`);
          if (choices.some((c) => /^\s*([①②③④]|\d+\.\s)/.test(c))) errors.push(`${where}: 보기에 번호를 붙이지 않음`);
          for (const re of STEM_BANNED) if (re.test(q.s)) errors.push(`${where}: 지시문 금지 표현 ${re}`);
          for (const re of CHOICE_BANNED) if (choices.some((c) => re.test(c))) errors.push(`${where}: 보기 금지 표현 ${re}`);
          const typoTarget = SPELLING_TOPIC.test(q.s) ? `${q.s}\n${q.e}`.replace(/'[^']*'/g, "''") : `${q.s}\n${choices.join("\n")}\n${q.e}`;
          // 빈칸 자리 "(          )" 의 연속 공백은 의도된 것이므로 제외
          const typoText = typoTarget.replace(/\(\s+\)/g, "()");
          for (const [re, fix] of TYPOS) {
            if (re.test(typoText)) errors.push(`${where}: 맞춤법 의심 ${re} → ${fix}`);
          }
          for (const text of [q.s, q.a, ...q.d, q.e]) {
            if (fixNumberJosa(text) !== text) errors.push(`${where}: 숫자 뒤 조사가 맞지 않음 → "${fixNumberJosa(text).slice(0, 60)}"`);
          }
          if ((q.s.match(/\(/g) ?? []).length !== (q.s.match(/\)/g) ?? []).length) errors.push(`${where}: 괄호 짝이 맞지 않음`);
          // "대화의 흐름이 자연스럽지 않은 것은?"처럼 공통 지시문이 있으므로 지시문+정답을 함께 비교
          const k = `${stemKey(q.s)}|${norm(q.a)}`;
          const prev = seen.get(k);
          if (prev) errors.push(`${where}: 문항 중복(지시문+정답) (← ${prev})`);
          else seen.set(k, where);
          const invalid = validateQuestion(
            assembleMCQ({ type: "MULTIPLE_CHOICE", difficulty: "MEDIUM", stem: q.s, correctValue: q.a, distractors: q.d, explanation: q.e })
          );
          if (invalid) errors.push(`${where}: ${invalid}`);
          const maxD = Math.max(...q.d.map((d) => d.length));
          if (q.a.length > 12 && q.a.length > maxD * 2) warnings.push(`${where}: 정답 보기만 유난히 김 (정답 티 남)`);
          if (subject === "수학") checkMath(where, grade, q);
        });
      }
    }
  }
}

// ── 균형 ────────────────────────────────────────────────
const index = getPracticeIndex();
const lines: string[] = [];
for (const subject of SUBJECT_NAMES) {
  for (const [grade, units] of Object.entries(index[subject])) {
    let g = { t: 0, E: 0, M: 0, H: 0 };
    for (const u of units) {
      g = { t: g.t + u.total, E: g.E + u.byLevel.E, M: g.M + u.byLevel.M, H: g.H + u.byLevel.H };
      if (u.total < MIN) errors.push(`${subject}-${grade} ${u.term}-${u.order} 「${u.name}」: ${u.total}문항 (< ${MIN})`);
      for (const lv of ["E", "M", "H"] as const) {
        if (u.byLevel[lv] === 0) errors.push(`${subject}-${grade} ${u.term}-${u.order} 「${u.name}」: 난이도 ${lv} 문항 없음`);
      }
      if (REPORT) lines.push(`  ${subject} ${grade}학년 ${u.term}-${u.order} ${u.name}: ${u.total} (쉬움 ${u.byLevel.E} / 보통 ${u.byLevel.M} / 어려움 ${u.byLevel.H})`);
    }
    lines.push(`${subject} ${grade}학년: ${g.t}문항 (쉬움 ${g.E} / 보통 ${g.M} / 어려움 ${g.H}), 단원 ${units.length}개`);
  }
}

console.log(lines.join("\n"));
console.log(`\n총 ${practiceTotal(index)}문항 (검사 ${total}건), 단원당 최소 ${MIN}문항 기준`);
if (warnings.length) console.log(`\n경고 ${warnings.length}건:\n- ${warnings.slice(0, 40).join("\n- ")}`);
if (errors.length) {
  console.error(`\nFAIL ${errors.length}건:\n- ${errors.slice(0, 200).join("\n- ")}`);
  process.exit(1);
}
console.log("\nPASS: 공개 연습 문제 은행 검증 통과");
