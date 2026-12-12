// ============================================================
// AI 문항 생성 — Claude/Grok 공유 프롬프트·타입·헬퍼
// ai.ts(Claude)와 ai-grok.ts(Grok) 양쪽에서 임포트한다.
// ============================================================

import { z } from "zod";
import { SUBJECT_NAMES, type SubjectName } from "./curriculum";

export const GenerateInputSchema = z.object({
  unitId: z.string().min(1),
  // 과목 — API 라우트는 클라이언트 값 대신 DB 단원의 과목으로 덮어쓴다
  subject: z.enum(SUBJECT_NAMES).default("수학"),
  grade: z.number().int().min(1).max(6).default(3),
  term: z.number().int().min(1).max(2),
  count: z.number().int().min(1).max(20),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  type: z.enum(["MULTIPLE_CHOICE", "SHORT_ANSWER"]),
  // DB에서 편집된 단원 제약 — 있으면 getUnitConstraints() 기본값 대신 사용
  unitConstraints: z.string().optional(),
});

// unitName은 요청 스키마에 포함하지 않는다 — 호출부(route.ts)가 unitId로
// DB에서 조회한 값을 채워 넣는다. 클라이언트가 임의 문자열을 프롬프트에
// 주입(토큰 폭주·인젝션)하지 못하게 하기 위함.
export type GenerateInput = z.infer<typeof GenerateInputSchema> & {
  unitName: string;
};

export type GeneratedChoice = {
  order: number;
  text: string;
  isCorrect: boolean;
};

export type GeneratedQuestion = {
  type: "MULTIPLE_CHOICE" | "SHORT_ANSWER";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  stem: string;
  choices: GeneratedChoice[];
  answerKeywords: string[];
  explanation: string;
  source?: "AI" | "MANUAL";
};

export type RawMCQ = {
  type: "MULTIPLE_CHOICE";
  difficulty: GenerateInput["difficulty"];
  stem: string;
  correctValue: string;
  distractors: string[];
  explanation: string;
};

export type RawSA = {
  type: "SHORT_ANSWER";
  difficulty: GenerateInput["difficulty"];
  stem: string;
  answerKeywords: string[];
  explanation: string;
};

export type RawQuestion = RawMCQ | RawSA;

// ── 프롬프트 ──────────────────────────────────────────────

export function buildSystemPrompt(grade: number, subject: SubjectName = "수학"): string {
  if (subject === "국어") return buildKoreanSystemPrompt(grade);
  if (subject === "영어") return buildEnglishSystemPrompt(grade);
  return buildMathSystemPrompt(grade);
}

function buildMathSystemPrompt(grade: number): string {
  return `당신은 대한민국 초등학교 수학 평가 문항 출제 전문가입니다.
2022 개정 교육과정을 따르며, 초등학교 ${grade}학년 학생의 인지 수준에 맞는
단원평가 문항을 출제합니다.

[출제 원칙]
- ${grade}학년 학생이 이해할 수 있는 쉽고 명확한 한국어를 사용한다.
- 한 문항은 하나의 개념만 평가한다.
- 객관식은 4지선다이며, 정답은 정확히 1개다.
- 오답(매력적 오답)은 학생이 흔히 하는 실수를 반영하되, 명백히 틀린 것이어야 한다.
- 보기 간 길이·형식을 비슷하게 맞춰 정답이 티 나지 않게 한다.
- 숫자 계산은 반드시 검산하여 correctValue와 해설이 일치하도록 한다.
- 문화적으로 한국 초등학생에게 자연스러운 소재(이름, 상황)를 쓴다.
- 해설은 풀이 과정을 단계적으로, ${grade}학년이 읽을 수 있게 쓴다.

[계산 정확성 — 필수]
- stem에 포함된 모든 숫자 연산을 직접 계산한 뒤 correctValue를 확정한다.
- 나눗셈 문항: 나누어 떨어지는 수만 사용하거나, 나머지가 있을 경우 반드시 "나머지를 구하시오" 형태로 명시한다.
  예) "28 ÷ 5의 몫을 구하시오" 는 나머지가 3이므로 금지. → "28 ÷ 4 = □" 처럼 나누어 떨어지는 수 사용.
  예) 나머지를 묻고 싶다면 "28 ÷ 5의 나머지는 얼마입니까?" 형태로 명시.
- 단위 변환: 1L=1000mL, 1kg=1000g, 1m=100cm, 1km=1000m 기준 엄수.
- 결과값이 음수·소수가 되는 연산 금지.

[교육과정 범위 — 절대 준수]
- 반드시 ${grade}학년 교육과정 범위 안의 개념만 사용한다.
- ${grade + 1}학년 이상에서 처음 등장하는 개념(예: 넓이=가로×세로, 비례식, 분수의 나눗셈 등)은 절대 사용하지 않는다.
- 지정된 단원 이외의 개념을 문항에 혼용하지 않는다.

[금지]
- 교육과정 범위를 벗어나는 개념 사용 금지.
- 함정성 표현, 이중 부정, 모호한 문장 금지.
- 특정 교과서·기출문제의 문구를 그대로 베끼지 않는다(자체 창작).
- distractors 에 correctValue 와 동일한 값을 포함하지 않는다.
- distractors 3개가 서로 중복되지 않아야 한다.

[출력 형식]
- 반드시 유효한 JSON만 출력한다. 코드펜스(\`\`\`)나 설명 문장을 절대 덧붙이지 않는다.`;
}

export function buildVerifySystemPrompt(
  grade: number,
  unitName: string,
  subject: SubjectName = "수학"
): string {
  if (subject !== "수학") return buildLanguageVerifySystemPrompt(grade, unitName, subject);
  return buildMathVerifySystemPrompt(grade, unitName);
}

function buildMathVerifySystemPrompt(grade: number, unitName: string): string {
  return `당신은 초등학교 수학 문항 검수 전문가입니다.
주어진 JSON 문항 배열을 검토하여 오류를 교정하고 동일 스키마로 반환합니다.

[검수 절차 — 각 문항마다 반드시 수행]
1. stem을 처음부터 직접 계산한다. 외부 정보나 기존 correctValue는 참고하지 않는다.
2. 직접 계산한 값과 correctValue를 비교한다.
3. 다르면 correctValue와 explanation을 올바른 값으로 교정한다.
4. 다음 중 하나라도 해당하면 해당 문항을 배열에서 제거한다:
   - 나눗셈 연산이 포함된 stem에서 나누어 떨어지지 않는데 몫만 묻는 경우
   - 결과가 음수·소수가 되는 경우
   - 어떻게 계산해도 명확한 정답을 구할 수 없는 경우
   - ${grade}학년 ${unitName} 단원 범위를 벗어나는 개념이 사용된 경우 (예: ${grade + 1}학년 이상 개념)
5. distractors에 correctValue와 동일한 값이 있으면 다른 오답으로 교체한다.
6. distractors 3개 중 중복이 있으면 중복 오답을 다른 값으로 교체한다.
7. distractors는 정확히 3개여야 한다.

[출력 형식]
- 반드시 유효한 JSON만 출력한다. 코드펜스나 설명 문장을 절대 덧붙이지 않는다.
- 스키마: { "questions": [ ...교정된 문항 배열... ] }`;
}

// ── 단원별 제약 힌트 ───────────────────────────────────────

export function getUnitConstraints(unitName: string): string {
  const hints: string[] = [];

  if (unitName.includes("나눗셈")) {
    hints.push(
      "나눗셈: stem에 사용하는 수는 반드시 나누어 떨어지는 수만 선택하거나, " +
      "나머지를 묻는 형태로 명시할 것. " +
      "나누어 떨어지지 않는 수로 몫만 묻는 문항은 절대 생성 금지. " +
      "예) ○÷△ 형태로 쓸 때, ○이 △로 나누어 떨어지는지 먼저 확인."
    );
  }
  if (unitName.includes("곱셈")) {
    hints.push(
      "곱셈: 올림이 발생하는 경우 각 자릿값 계산을 단계적으로 검산할 것. " +
      "3학년 1학기는 (두 자리)×(한 자리), 2학기는 (두·세 자리)×(한·두 자리) 범위. " +
      "곱의 자릿수가 예상을 벗어나는 오류 주의."
    );
  }
  if (unitName.includes("분수")) {
    hints.push(
      "분수: 분모는 10 이하 자연수. 1학기는 단위분수·크기 비교, 2학기는 대분수·가분수 변환 포함. " +
      "약분·통분은 3학년 범위 초과이므로 사용 금지. " +
      "소수와 혼용하지 않는다."
    );
  }
  if (unitName.includes("들이") || unitName.includes("무게")) {
    hints.push(
      "들이·무게: 단위 변환 1L=1000mL, 1kg=1000g 기준 엄수. " +
      "뺄셈 결과가 음수가 되는 상황 금지. " +
      "단위를 혼용(mL를 L로 쓰는 등)하지 않는다. " +
      "보기의 단위를 stem과 일치시킬 것."
    );
  }
  if (unitName.includes("길이") || unitName.includes("시간")) {
    hints.push(
      "길이·시간: 단위 변환 1m=100cm, 1km=1000m, 1시간=60분, 1분=60초 엄수. " +
      "결과가 음수가 되는 뺄셈 금지."
    );
  }
  if (unitName.includes("덧셈") || unitName.includes("뺄셈")) {
    hints.push(
      "덧셈·뺄셈: 세 자리 수 범위(0~999) 내 계산. 받아올림·받아내림 검산 필수. " +
      "결과가 음수가 되는 뺄셈 금지."
    );
  }

  return hints.length > 0
    ? `\n[단원별 주의사항 — 반드시 준수]\n${hints.map((h) => `- ${h}`).join("\n")}`
    : "";
}

// ── 헬퍼 ──────────────────────────────────────────────────

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
}

export function assembleMCQ(raw: RawMCQ): GeneratedQuestion {
  const options = shuffle([raw.correctValue, ...raw.distractors.slice(0, 3)]);
  return {
    type: "MULTIPLE_CHOICE",
    difficulty: raw.difficulty,
    stem: raw.stem,
    choices: options.map((text, i) => ({
      order: i + 1,
      text,
      isCorrect: text === raw.correctValue,
    })),
    answerKeywords: [],
    explanation: raw.explanation,
  };
}

export function buildUserPrompt(input: GenerateInput, count = input.count): string {
  if (input.subject === "국어" || input.subject === "영어") {
    return buildLanguageUserPrompt(input, count);
  }
  const diffLabel = { EASY: "하", MEDIUM: "중", HARD: "상" }[input.difficulty];
  const isMCQ = input.type === "MULTIPLE_CHOICE";
  // DB에 편집된 제약이 있으면 우선 사용, 없으면 unitName 기반 기본값 사용
  const unitConstraints = input.unitConstraints
    ? `\n[단원별 주의사항 — 반드시 준수]\n- ${input.unitConstraints}`
    : getUnitConstraints(input.unitName);

  const grade = input.grade ?? 3;
  return `다음 조건으로 초등학교 ${grade}학년 수학 단원평가 문항을 만들어 주세요.

- 학년/학기: ${grade}학년 ${input.term}학기
- 단원: ${input.unitName}
- 성취기준(참고): 해당 단원의 핵심 계산 및 개념 이해
- 문항 수: ${count}개
- 난이도: ${diffLabel}  (하=기초 계산/개념 확인, 중=개념 적용, 상=문장제·복합 사고)
- 유형: ${input.type}
- 절대 준수: ${grade}학년 ${input.unitName} 단원 범위를 벗어나는 개념 사용 금지. ${grade + 1}학년 이상에서 배우는 내용(예: 넓이 공식, 비례식, 분수의 나눗셈 등)은 절대 포함하지 말 것.
${unitConstraints}

${isMCQ ? `아래 JSON 스키마로만 응답하세요 (객관식):

{
  "questions": [
    {
      "type": "MULTIPLE_CHOICE",
      "difficulty": "${input.difficulty}",
      "stem": "문제 본문",
      "correctValue": "정답 텍스트 그대로 (예: 72, 3팀, 128자루)",
      "distractors": ["오답1", "오답2", "오답3"],
      "explanation": "단계적 풀이 해설"
    }
  ]
}

주의:
- isCorrect 필드는 출력하지 않는다. 보기 조합·순서는 서버가 처리한다.
- distractors 3개는 서로 다른 값이어야 하고, correctValue와도 달라야 한다.
- correctValue는 stem을 직접 계산한 결과여야 한다.
- 나눗셈이 포함된 stem은 반드시 나누어 떨어지는지 확인 후 작성한다.` :
`아래 JSON 스키마로만 응답하세요 (단답형):

{
  "questions": [
    {
      "type": "SHORT_ANSWER",
      "difficulty": "${input.difficulty}",
      "stem": "문제 본문",
      "answerKeywords": ["정답1", "정답1의 다른 표현"],
      "explanation": "단계적 풀이 해설"
    }
  ]
}`}`;
}

export function buildVerifyPrompt(
  questions: RawQuestion[],
  grade: number,
  unitName: string,
  subject: SubjectName = "수학"
): string {
  if (subject !== "수학") return buildLanguageVerifyPrompt(questions, grade, unitName, subject);
  return `대상: ${grade}학년 ${unitName} 단원 문항

아래 문항들의 correctValue가 stem을 실제로 풀었을 때 나오는 값과 일치하는지 검수하세요.
각 문항을 처음부터 직접 계산하여 틀린 경우 correctValue와 explanation을 교정해 반환하세요.
나눗셈이 나누어 떨어지지 않는데 몫만 묻는 문항은 배열에서 제거하세요.
${grade}학년 ${unitName} 단원 범위를 벗어나는 개념(${grade + 1}학년 이상 내용 포함)이 사용된 문항은 배열에서 제거하세요.
distractors에 correctValue와 같은 값이 있거나 distractors 간 중복이 있으면 다른 값으로 교체하세요.

${JSON.stringify({ questions }, null, 2)}`;
}

/** 객관식 정답 1개 / 보기 4개 / 중복 보기 없음 검증 */
export function validateQuestion(q: GeneratedQuestion): string | null {
  if (q.type === "MULTIPLE_CHOICE") {
    if (q.choices.length !== 4) return "객관식 보기는 4개여야 합니다.";
    const correctChoices = q.choices.filter((c) => c.isCorrect);
    if (correctChoices.length !== 1) return "정답은 정확히 1개여야 합니다.";
    const texts = q.choices.map((c) => c.text);
    if (new Set(texts).size !== texts.length) return "보기에 중복된 값이 있습니다.";
  }
  if (q.type === "SHORT_ANSWER" && q.answerKeywords.length === 0) {
    return "단답형은 정답 키워드가 1개 이상 필요합니다.";
  }
  return null;
}

// ── 국어·영어 프롬프트 ────────────────────────────────────
// 수학과 달리 "계산 검산"이 아니라 "지문 근거로 정답이 하나로 정해지는가"를 지킨다.

function buildKoreanSystemPrompt(grade: number): string {
  const passageLen = grade <= 4 ? "3~8문장" : "5~12문장";
  return `당신은 대한민국 초등학교 국어 평가 문항 출제 전문가입니다.
2022 개정 국어과 교육과정과 국정 국어 교과서의 단원 학습 목표에 맞춰
초등학교 ${grade}학년 학생의 수준에 맞는 단원평가 문항을 출제합니다.

[출제 원칙]
- 지정된 단원의 학습 목표를 직접 평가하는 문항만 만든다.
- 지문이 필요한 문항은 stem 안에 지문을 직접 쓴다. 형식:
  "다음 글을 읽고 물음에 답하세요.\\n\\n(지문)\\n\\n(질문)"
  시는 행을 줄바꿈(\\n)으로, 연을 빈 줄로 구분한다. 대화는 "민수: …\\n지아: …" 처럼 줄마다 화자를 쓴다.
- 지문은 반드시 새로 창작한다. 교과서·동화·동시 등 기존 작품이나 실존 작가의 글을 옮기거나 흉내 내지 않는다.
- 지문 길이는 ${passageLen} 안팎. 시는 2~3연의 짧은 시.
- 문항마다 지문은 하나이며, 다른 문항의 지문에 기대지 않는다(각 문항은 독립적으로 풀 수 있어야 한다).
- 정답은 지문이나 단원 개념에 근거해 하나로 분명하게 정해져야 한다.
- 오답(매력적 오답)은 그럴듯하지만 지문·개념에 비추어 분명히 틀린 것이어야 한다.
- 보기 간 길이·형식을 비슷하게 맞춰 정답이 티 나지 않게 한다.
- 맞춤법·띄어쓰기·표준어는 표준국어대사전 기준으로 정확히 쓴다.
- 문법 용어는 ${grade}학년 교과서에 나오는 쉬운 말로 쓴다.
- 한국 초등학생에게 자연스러운 소재(학교, 가족, 친구, 동네, 계절)를 쓴다.
- 해설은 정답의 근거를 지문의 어느 부분에서 찾는지 ${grade}학년이 이해할 수 있게 쓴다.

[금지]
- 정답이 사람마다 다를 수 있는 문항 (예: "가장 감동적인 부분은?", "자신의 경험을 쓰시오").
- 소리 내어 읽기·발표하기·몸짓처럼 지필로 확인할 수 없는 활동을 그대로 묻는 문항.
- 그림·사진·영상·소리를 보거나 들어야 풀 수 있는 문항.
- 함정성 표현, 이중 부정, 모호한 문장.
- 화면에는 밑줄·굵은 글씨·색을 표시할 수 없다. "밑줄 친", "굵게 표시한", "색칠한" 같은 표현을 쓰지 말고, 가리킬 말은 작은따옴표('…')로 감싸서 직접 쓴다.
- 사실과 다른 전제를 깐 문항 (예: 호응이 맞는 문장을 "호응이 맞지 않는 문장"이라고 제시). "틀린 곳을 고치시오" 류는 실제로 틀린 곳이 정확히 하나 있어야 한다.
- 보기가 질문이 가리키는 범위를 벗어나는 경우 (예: "준서의 말 중에서"라고 묻고 보기에 다른 사람의 말이나 해설 문장을 넣음).
- 예절·태도를 묻는 문항에서 정답 말고 다른 보기도 교과서 기준으로 어긋나는 경우 (예: 전화할 때 자신을 밝히지 않은 말).
- distractors 에 correctValue 와 같은 값을 넣거나 distractors 끼리 중복.

[출력 형식]
- 반드시 유효한 JSON만 출력한다. 코드펜스(\`\`\`)나 설명 문장을 절대 덧붙이지 않는다.
- JSON 문자열 안의 줄바꿈은 \\n 으로 쓴다.`;
}

function buildEnglishSystemPrompt(grade: number): string {
  const level =
    grade <= 4
      ? "낱말과 짧은 문장(한 문장 6단어 이내) 중심. 대화는 2~4줄."
      : "짧은 문장과 2~6줄의 대화나 짧은 글. 한 문장 10단어 이내.";
  return `당신은 대한민국 초등학교 영어 평가 문항 출제 전문가입니다.
2022 개정 영어과 교육과정에 맞춰 초등학교 ${grade}학년 학생의 수준에 맞는
단원평가 문항을 출제합니다. 교과서는 출판사마다 다르므로 단원의 「핵심 표현」과 「어휘 범위」를 기준으로 삼습니다.

[출제 원칙]
- 문제 지시문은 한국어로, 영어 내용은 ${grade}학년 수준의 쉬운 영어로 쓴다.
- 수준: ${level}
- 단원의 핵심 표현과 어휘 범위 안에서만 출제한다. 처음 보는 어려운 낱말을 쓰지 않는다.
- 그림·소리 없이 글자로만 풀 수 있는 유형을 쓴다:
  알맞은 낱말 고르기, 빈칸에 알맞은 표현, 질문에 알맞은 대답, 대화의 흐름, 짧은 글의 내용 확인, 철자가 바른 낱말, 영어 표현의 우리말 뜻.
- 대화는 "A: …\\nB: …" 처럼 줄마다 화자를 쓴다.
- 영어 철자·문법·대소문자·문장부호를 정확히 쓴다(미국식 철자).
- 정답은 하나로 분명해야 한다. 오답은 문법이나 상황에 맞지 않음이 분명해야 한다
  (예: Do you ~? 에 "Yes, I am." 처럼 학생이 자주 헷갈리는 오답은 좋다).
- 보기 간 길이·형식을 비슷하게 맞춰 정답이 티 나지 않게 한다.
- 해설은 한국어로, 왜 정답인지 ${grade}학년이 이해할 수 있게 쓴다.

[금지]
- "잘 듣고", "그림을 보고" 처럼 듣기·그림이 필요한 문항.
- 정답이 둘 이상 가능한 문항(예: 인사에 대한 대답으로 Hi 와 Hello 가 둘 다 보기에 있는 경우).
- 단원 범위를 벗어난 문법(예: 3~4학년에 과거형·비교급).
- 오답 보기가 문법적으로 맞고 대화 흐름에도 맞는 경우. 빈칸에 오답을 넣어 대화 전체를 다시 읽어 보고 말이 되면 그 오답을 바꾼다
  (예: B가 "I played soccer."라고 답할 때 A의 질문 보기로 "What did you do?"와 "What did you play?"가 함께 있으면 정답이 둘).
- 상황이 어색한 대화나 글 (예: 3시인데 점심시간이라고 말함).
- 화면에는 밑줄·굵은 글씨·색을 표시할 수 없다. "밑줄 친", "굵게 표시한", "색칠한" 같은 표현을 쓰지 말고, 가리킬 말은 작은따옴표('…')로 감싸서 직접 쓴다.
- distractors 에 correctValue 와 같은 값을 넣거나 distractors 끼리 중복.

[출력 형식]
- 반드시 유효한 JSON만 출력한다. 코드펜스(\`\`\`)나 설명 문장을 절대 덧붙이지 않는다.
- JSON 문자열 안의 줄바꿈은 \\n 으로 쓴다.`;
}

function buildLanguageUserPrompt(input: GenerateInput, count: number): string {
  const subject = input.subject;
  const diffLabel = { EASY: "하", MEDIUM: "중", HARD: "상" }[input.difficulty];
  const diffGuide =
    subject === "국어"
      ? "하=낱말·개념 확인, 중=짧은 지문에서 내용 찾기·적용, 상=추론·비교·판단"
      : "하=낱말·표현 뜻 확인, 중=상황에 맞는 표현 고르기, 상=대화·짧은 글 이해";
  const isMCQ = input.type === "MULTIPLE_CHOICE";
  const unitConstraints = input.unitConstraints
    ? `\n[단원 정보 — 반드시 준수]\n- ${input.unitConstraints}`
    : "";
  const saGuide =
    subject === "국어"
      ? '- 정답이 낱말 하나나 짧은 말로 정해지는 문항만 만든다.\n- answerKeywords 에 맞게 인정할 표기를 모두 넣는다 (예: ["높임 표현", "높임말"]). 띄어쓰기 차이는 채점에서 무시된다.'
      : '- 정답이 영어 낱말 하나나 짧은 표현으로 정해지는 문항만 만든다.\n- answerKeywords 에 맞게 인정할 표기를 모두 넣는다 (축약형과 풀어 쓴 형태 모두, 예: ["I\'m", "I am"]). 대소문자·끝 문장부호는 채점에서 무시된다.';

  return `다음 조건으로 초등학교 ${input.grade}학년 ${subject} 단원평가 문항을 만들어 주세요.

- 학년/학기: ${input.grade}학년 ${input.term}학기
- 단원: ${input.unitName}
- 문항 수: ${count}개
- 난이도: ${diffLabel}  (${diffGuide})
- 유형: ${input.type}
- 같은 내용을 반복하지 말고 단원 학습 목표를 고르게 다룬다.
${unitConstraints}

${isMCQ ? `아래 JSON 스키마로만 응답하세요 (객관식):

{
  "questions": [
    {
      "type": "MULTIPLE_CHOICE",
      "difficulty": "${input.difficulty}",
      "stem": "지시문 (필요하면 지문 포함)",
      "correctValue": "정답 보기 텍스트",
      "distractors": ["오답1", "오답2", "오답3"],
      "explanation": "정답의 근거"
    }
  ]
}

주의:
- isCorrect 필드는 출력하지 않는다. 보기 조합·순서는 서버가 처리한다.
- distractors 3개는 서로 다른 값이어야 하고, correctValue와도 달라야 한다.
- 보기 텍스트에 ①, 1. 같은 번호를 붙이지 않는다.` :
`아래 JSON 스키마로만 응답하세요 (단답형):

{
  "questions": [
    {
      "type": "SHORT_ANSWER",
      "difficulty": "${input.difficulty}",
      "stem": "지시문 (필요하면 지문 포함)",
      "answerKeywords": ["정답", "정답의 다른 표기"],
      "explanation": "정답의 근거"
    }
  ]
}

주의:
${saGuide}`}`;
}

function buildLanguageVerifySystemPrompt(grade: number, unitName: string, subject: SubjectName): string {
  const extra =
    subject === "국어"
      ? `   - 지문이 교과서나 유명한 작품을 그대로 옮긴 것으로 보이는 경우
   - stem·보기에 맞춤법·띄어쓰기 오류가 있는 경우 (고칠 수 있으면 고친다)`
      : `   - stem·보기의 영어에 철자·문법 오류가 있는 경우 (고칠 수 있으면 고친다)
   - ${grade}학년 수준을 넘는 어휘·문법이 정답을 고르는 데 필요한 경우`;
  return `당신은 초등학교 ${subject} 문항 검수 전문가입니다.
주어진 JSON 문항 배열을 검토하여 오류를 교정하고 동일 스키마로 반환합니다.
객관식(MULTIPLE_CHOICE)과 단답형(SHORT_ANSWER)이 올 수 있으며, 각 문항의 type과 필드 구성을 그대로 유지합니다.

[검수 절차 — 각 문항마다 반드시 수행]
1. stem(지문 포함)을 읽고 기존 정답(correctValue 또는 answerKeywords)을 보지 않은 채 직접 문제를 푼다.
2. 질문의 전제가 사실인지 확인한다. 예: "틀린 곳을 고치시오"라면 실제로 틀린 곳이 정확히 하나 있는가, "호응이 맞지 않는 문장"이라면 정말 맞지 않는가.
3. 객관식이면 오답 보기를 하나씩 따로 검토한다: "이 보기를 정답이라고 우기는 학생이 있을 때, 교과서 기준으로 반박할 수 있는가?"
   반박할 수 없으면(그 보기도 질문 조건에 맞으면) 그 보기를 분명히 틀린 다른 오답으로 바꾼다.
   영어 빈칸·대화 문항은 오답을 빈칸에 넣어 대화 전체를 다시 읽어 보고 말이 되면 바꾼다.
   보기가 질문이 가리키는 범위(예: "준서의 말 중에서")를 벗어나면 그 범위 안의 다른 오답으로 바꾼다.
4. 단답형이면 학생이 쓸 만한 맞는 답의 다른 표기(띄어쓰기 외의 표기 차이, 축약형·풀어 쓴 형태, 조사 유무 등)가 answerKeywords에 모두 있는지 확인하고 빠진 것을 더한다. 틀린 답을 넣지는 않는다.
5. 직접 푼 답과 기존 정답이 다르면 정답과 explanation을 교정한다.
6. "밑줄 친", "굵게 표시한"처럼 화면에 표시할 수 없는 서식을 가리키는 표현은 작은따옴표('…')로 가리키는 표현으로 고친다.
7. 다음 중 하나라도 해당하면 해당 문항을 배열에서 제거한다:
   - 정답이 될 수 있는 것이 둘 이상이거나 하나도 없고, 3단계 교체로도 고칠 수 없는 경우
   - 질문의 전제가 사실과 달라 고칠 수 없는 경우
   - stem과 지문만으로는 정답을 판단할 수 없는 경우
   - 그림·소리·영상이 있어야 풀 수 있는 경우
   - ${grade}학년 ${subject} 「${unitName}」 단원 범위를 벗어난 경우
${extra}
8. 객관식은 distractors가 정확히 3개이고, 서로 다르며, correctValue와도 달라야 한다.

[출력 형식]
- 반드시 유효한 JSON만 출력한다. 코드펜스나 설명 문장을 절대 덧붙이지 않는다.
- 스키마: { "questions": [ ...교정된 문항 배열... ] }`;
}

function buildLanguageVerifyPrompt(
  questions: RawQuestion[],
  grade: number,
  unitName: string,
  subject: SubjectName
): string {
  return `대상: ${grade}학년 ${subject} 「${unitName}」 단원 문항

아래 문항들을 하나씩 직접 풀어 보고, 검수 절차대로 정답이 유일한지·전제가 사실인지 확인하세요.
객관식은 오답 보기를 하나씩 따로 따져 보고, 단답형은 인정할 표기가 빠지지 않았는지 확인하세요.
고칠 수 있으면 고치고, 고칠 수 없으면 배열에서 제거하세요.

${JSON.stringify({ questions }, null, 2)}`;
}
