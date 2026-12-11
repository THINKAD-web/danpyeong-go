/**
 * 과목 확장(수학·국어·영어) 검증 — 교육과정 데이터, 프롬프트 분기, 단답형 채점 정규화, 문항 요약 (DB·API 불필요).
 * 실행: npx tsx scripts/verify-subjects.ts
 */
import {
  CURRICULUM,
  SUBJECT_NAMES,
  gradesFor,
  isSubjectName,
  mathUnitsFor,
  unitsFor,
} from "../src/lib/curriculum";
import {
  buildSystemPrompt,
  buildUserPrompt,
  buildVerifyPrompt,
  buildVerifySystemPrompt,
  type GenerateInput,
} from "../src/lib/ai-shared";
import { gradeShortAnswer } from "../src/lib/grading";
import { stemSummary } from "../src/lib/question-helpers";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

// ── 교육과정 데이터 ───────────────────────────────────────
assert(gradesFor("수학").join() === "3,4", "수학 grades = 3,4");
assert(gradesFor("국어").join() === "3,4,5,6", "국어 grades = 3..6");
assert(gradesFor("영어").join() === "3,4,5,6", "영어 grades = 3..6");
assert(isSubjectName("국어") && !isSubjectName("과학") && !isSubjectName(undefined), "isSubjectName");

for (const subject of SUBJECT_NAMES) {
  for (const grade of gradesFor(subject)) {
    for (const term of [1, 2]) {
      const units = CURRICULUM[subject][grade].filter((u) => u.term === term);
      const orders = units.map((u) => u.order);
      assert(
        units.length >= 4 && orders.every((o, i) => o === i + 1),
        `${subject} ${grade}-${term}: ${units.length} units, orders 1..n`
      );
      assert(
        units.every((u) => u.name.trim().length > 0 && u.constraints.trim().length > 0),
        `${subject} ${grade}-${term}: names and constraints present`
      );
      assert(new Set(units.map((u) => u.name)).size === units.length, `${subject} ${grade}-${term}: unit names unique`);
    }
  }
}

assert(
  JSON.stringify(mathUnitsFor(3, 1)) === JSON.stringify(unitsFor("수학", 3, 1)),
  "mathUnitsFor is unitsFor(수학)"
);
assert(unitsFor("국어", 5, 2).every((u) => !("constraints" in u)), "unitsFor omits constraints");
assert(unitsFor("수학", 5, 1).length === 0, "수학 5학년 not supported yet → empty");

// ── 프롬프트 분기 ─────────────────────────────────────────
const base: Omit<GenerateInput, "subject"> = {
  unitId: "u",
  unitName: "서로 존중하며 대화해요",
  grade: 3,
  term: 2,
  count: 3,
  difficulty: "MEDIUM",
  type: "MULTIPLE_CHOICE",
  unitConstraints: "학습 목표: ① 높임 표현을 바르게 사용하기.",
};

assert(buildSystemPrompt(3).includes("수학 평가 문항 출제 전문가"), "default system prompt = 수학");
assert(buildSystemPrompt(3, "수학") === buildSystemPrompt(3), "수학 system prompt unchanged by default arg");
assert(buildSystemPrompt(3, "국어").includes("국어 평가 문항 출제 전문가"), "국어 system prompt");
assert(buildSystemPrompt(5, "영어").includes("영어 평가 문항 출제 전문가"), "영어 system prompt");
assert(!buildSystemPrompt(3, "국어").includes("나눗셈"), "국어 system prompt has no math rules");
assert(buildSystemPrompt(3, "국어").includes("새로 창작"), "국어 prompt requires original passages");
assert(buildSystemPrompt(4, "영어").includes("6단어 이내"), "영어 3~4학년 sentence length");
assert(buildSystemPrompt(6, "영어").includes("10단어 이내"), "영어 5~6학년 sentence length");

const koUser = buildUserPrompt({ ...base, subject: "국어" });
assert(koUser.includes("3학년 국어 단원평가") && koUser.includes("높임 표현"), "국어 user prompt has subject + constraints");
assert(!koUser.includes("나누어 떨어지는지"), "국어 user prompt has no division rule");
const mathUser = buildUserPrompt({ ...base, subject: "수학", unitName: "나눗셈", unitConstraints: undefined });
assert(mathUser.includes("수학 단원평가") && mathUser.includes("나누어 떨어지는지"), "수학 user prompt unchanged path");
const enSA = buildUserPrompt({ ...base, subject: "영어", unitName: "기분 말하기", type: "SHORT_ANSWER" });
assert(enSA.includes("SHORT_ANSWER") && enSA.includes("축약형"), "영어 short-answer prompt asks for variants");

assert(buildVerifySystemPrompt(3, "나눗셈").includes("직접 계산"), "수학 verify prompt");
assert(buildVerifySystemPrompt(3, "높임", "국어").includes("국어 문항 검수"), "국어 verify prompt");
assert(buildVerifyPrompt([], 3, "기분 말하기", "영어").includes("영어 「기분 말하기」"), "영어 verify user prompt");

// ── 단답형 채점 정규화 ────────────────────────────────────
assert(gradeShortAnswer("Apple", ["apple"]), "EN: case-insensitive");
assert(gradeShortAnswer("apple.", ["apple"]), "EN: trailing period ignored");
assert(gradeShortAnswer("I’m happy!", ["I'm happy"]), "EN: curly apostrophe + trailing ! ignored");
assert(gradeShortAnswer('"swim"', ["swim"]), "EN: surrounding quotes ignored");
assert(!gradeShortAnswer("swims", ["swim"]), "EN: different word still wrong");
assert(gradeShortAnswer("높임표현", ["높임 표현"]), "KO: spacing ignored");
assert(gradeShortAnswer("3.5", ["3.5"]) && !gradeShortAnswer("35", ["3.5"]), "MATH: decimal point kept");
assert(gradeShortAnswer("72.", ["72"]), "MATH: trailing period ignored");
assert(gradeShortAnswer("1 2/3", ["1과 2/3"]) && !gradeShortAnswer("12/3", ["1과 2/3"]), "MATH: mixed numbers unchanged");

// ── 문항 요약 (PDF 리포트) ────────────────────────────────
assert(stemSummary("24 ÷ 4는 얼마입니까?") === "24 ÷ 4는 얼마입니까?", "summary: single block unchanged");
assert(
  stemSummary("다음 글을 읽고 물음에 답하세요.\n\n어제 비가 왔다.\n그래서 우산을 썼다.\n\n글쓴이는 무엇을 썼나요?") ===
    "글쓴이는 무엇을 썼나요?",
  "summary: passage stem → question"
);
assert(stemSummary("A: Hi.\nB: Hello.") === "A: Hi. B: Hello.", "summary: line breaks flattened");

console.log("\nAll subject checks passed.");
