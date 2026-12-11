// 초등 수학·국어·영어 단원 목록 (2022 개정 교육과정)
// 수학: EBS 기준
// - prisma/seed.ts 의 DB 시드 원본
// - /demo 페이지가 네트워크 대기 없이 단원 목록을 즉시 보여주기 위한 정적 데이터
// 단원을 추가·변경하면 seed 를 다시 실행해 DB 와 맞춰야 한다 (term+order 가 매칭 키).

export type CurriculumUnit = { term: number; order: number; name: string; constraints: string };

// ── 3학년 수학 ────────────────────────────────────────────
// constraints: getUnitConstraints() 휴리스틱 내용을 단원별로 이전 + 단원 특화 보완
export const GRADE3_UNITS: CurriculumUnit[] = [
  {
    term: 1, order: 1, name: "덧셈과 뺄셈",
    constraints: "세 자리 수 범위(0~999) 내 덧셈·뺄셈. 받아올림·받아내림 검산 필수. 결과가 음수가 되는 뺄셈 금지.",
  },
  {
    term: 1, order: 2, name: "평면도형",
    constraints: "선분·반직선·직선, 각, 직각, 직각삼각형·직사각형·정사각형 등 3학년 평면도형 개념 중심. 넓이·둘레 공식(4학년 이상) 사용 금지. 변의 길이는 양의 정수(cm).",
  },
  {
    term: 1, order: 3, name: "나눗셈",
    constraints: "stem에 사용하는 수는 반드시 나누어 떨어지는 수만 선택하거나, 나머지를 묻는 형태로 명시할 것. 나누어 떨어지지 않는 수로 몫만 묻는 문항 절대 금지. 3학년 1학기 나눗셈 범위 내.",
  },
  {
    term: 1, order: 4, name: "곱셈",
    constraints: "3학년 1학기: (두 자리)×(한 자리) 범위. 올림이 발생하는 경우 각 자릿값 계산을 단계적으로 검산. 곱의 자릿수가 예상을 벗어나는 오류 주의.",
  },
  {
    term: 1, order: 5, name: "길이와 시간",
    constraints: "단위 변환 1m=100cm, 1km=1000m, 1시간=60분, 1분=60초 엄수. 결과가 음수가 되는 뺄셈 금지. 보기의 단위를 stem과 일치시킬 것.",
  },
  {
    term: 1, order: 6, name: "분수와 소수",
    constraints: "분모는 10 이하 자연수. 단위분수·크기 비교·소수(소수 한 자리) 중심. 약분·통분은 3학년 범위 초과이므로 사용 금지. 분수와 소수를 한 문항에서 혼용하지 않는다.",
  },
  {
    term: 2, order: 1, name: "곱셈",
    constraints: "3학년 2학기: (두·세 자리)×(한·두 자리) 범위. 올림이 발생하는 경우 각 자릿값 계산을 단계적으로 검산. 곱의 자릿수가 예상을 벗어나는 오류 주의.",
  },
  {
    term: 2, order: 2, name: "나눗셈",
    constraints: "stem에 사용하는 수는 반드시 나누어 떨어지는 수만 선택하거나, 나머지를 묻는 형태로 명시할 것. 나누어 떨어지지 않는 수로 몫만 묻는 문항 절대 금지. 3학년 2학기 나눗셈 범위 내.",
  },
  {
    term: 2, order: 3, name: "원",
    constraints: "원의 중심·반지름·지름 관계(지름=반지름×2) 중심. 원주율·원둘레·넓이 공식은 3학년 범위 초과이므로 사용 금지. 길이는 양의 정수.",
  },
  {
    term: 2, order: 4, name: "분수",
    constraints: "분모는 10 이하 자연수. 대분수·가분수 변환 포함 가능. 약분·통분은 3학년 범위 초과이므로 사용 금지. 소수와 혼용하지 않는다.",
  },
  {
    term: 2, order: 5, name: "들이와 무게",
    constraints: "단위 변환 1L=1000mL, 1kg=1000g 기준 엄수. 뺄셈 결과가 음수가 되는 상황 금지. 단위를 혼용(mL를 L로 쓰는 등)하지 않는다. 보기의 단위를 stem과 일치시킬 것.",
  },
  {
    term: 2, order: 6, name: "자료의 정리",
    constraints: "자료 수치는 양의 정수. 표·그림그래프 읽기·비교·합계 중심. 눈금 단위를 문제에 명확히 표시. 평균·비율 등 상위 학년 개념 사용 금지.",
  },
];

// ── 4학년 수학 (신규) ─────────────────────────────────────
export const GRADE4_UNITS: CurriculumUnit[] = [
  {
    term: 1, order: 1, name: "큰 수",
    constraints: "만·억·조 단위까지만 다룰 것(4학년 범위). 읽기·자릿값·크기 비교 중심. 숫자는 10자리 이하로 제한. 자릿수 오류 없이 검산할 것.",
  },
  {
    term: 1, order: 2, name: "각도",
    constraints: "각의 크기는 반드시 정수 도(°)로 표현. 예각(0°<x<90°)·둔각(90°<x<180°)·직각(90°) 분류 정확히. 각도의 합·차 계산 결과는 0~360° 범위 내. 계산 결과 검산 필수.",
  },
  {
    term: 1, order: 3, name: "곱셈과 나눗셈",
    constraints: "(세 자리 수)×(두 자리 수), (세 자리 수)÷(두 자리 수) 범위 내. 나눗셈 문제는 나누어떨어지거나 나머지를 명확히 묻는 형식으로. 반드시 나머지 < 나누는 수 조건 검산. 계산 결과가 음수가 되지 않도록.",
  },
  {
    term: 1, order: 4, name: "평면도형의 이동",
    constraints: "밀기·뒤집기·돌리기 세 가지 이동 개념 중심. 계산보다 도형의 변화 이해를 묻는 문항 위주. 이동 방향(위·아래·왼쪽·오른쪽), 회전 각도(90°·180°·270°)는 명확히 제시.",
  },
  {
    term: 1, order: 5, name: "막대그래프",
    constraints: "자료 수치는 양의 정수로 제한. 눈금 단위를 문제에 명확히 표시. 막대 높이와 수치의 일치를 검산. 읽기·비교·합계 중심 문항.",
  },
  {
    term: 1, order: 6, name: "규칙 찾기",
    constraints: "수 배열 또는 도형 배열의 규칙 찾기. 4학년 수준의 단순 규칙(등차수열, 배수 관계 등). 규칙에서 도출되는 다음 항을 명확히 검산할 것.",
  },
  {
    term: 2, order: 1, name: "분수의 덧셈과 뺄셈",
    constraints: "분모가 같은 분수의 덧셈·뺄셈만(이분모 혼합 금지). 대분수 포함 가능하나 분모는 동일해야 함. 계산 결과가 음수가 되지 않도록. 결과는 기약분수 또는 대분수로 표현. 반드시 계산 결과 검산.",
  },
  {
    term: 2, order: 2, name: "삼각형",
    constraints: "변 기준: 이등변삼각형(두 변 같음)·정삼각형(세 변 같음). 각 기준: 예각삼각형·직각삼각형·둔각삼각형. 정의 혼동 없이 정확히. 삼각 부등식(두 변의 합 > 나머지 한 변) 위반 금지. 변의 길이는 양의 정수(cm).",
  },
  {
    term: 2, order: 3, name: "소수의 덧셈과 뺄셈",
    constraints: "소수점 이하 두 자리(0.01 단위)까지만. 자릿수를 맞춰 계산하고 결과 검산 필수. 뺄셈은 큰 수에서 작은 수를 빼서 결과가 0 이상이어야 함(음수 결과 금지). 소수 자리수 오류 없이.",
  },
  {
    term: 2, order: 4, name: "사각형",
    constraints: "수직·평행 개념과 사다리꼴·평행사변형·마름모·직사각형·정사각형 정의·성질 정확히. 포함 관계(예: 정사각형은 직사각형이기도 함) 오류 없이. 변의 길이와 각도는 각 도형의 정의에 맞게 검산.",
  },
  {
    term: 2, order: 5, name: "꺾은선 그래프",
    constraints: "자료 수치는 양의 정수. 시간 순서에 따른 변화 경향(증가·감소·유지) 읽기 중심. 눈금 단위 명확히 제시. 꺾은선 기울기와 수치 변화의 일치 검산.",
  },
  {
    term: 2, order: 6, name: "다각형",
    constraints: "변의 수에 따른 분류(삼각형~십각형). 정다각형은 모든 변과 각이 같은 도형. 대각선 수: n각형의 대각선 수 = n(n-3)÷2. 볼록 다각형 범위 내. 대각선 수 계산 시 공식 검산 필수.",
  },
];

export const MATH_UNITS_BY_GRADE: Record<number, CurriculumUnit[]> = {
  3: GRADE3_UNITS,
  4: GRADE4_UNITS,
};

/** 수학 전용 (하위 호환) — unitsFor("수학", …) 와 같다 */
export function mathUnitsFor(grade: number, term: number): { term: number; order: number; name: string }[] {
  return unitsFor("수학", grade, term);
}

// ══════════════════════════════════════════════════════════
// 국어 (2022 개정 국정 교과서 3~6학년)
// 출처: 미래엔 엠티처 2022 개정 국어 교과활동 목차 (2026-12 확인)
// - 학기마다 (가)권 1~3단원 + (나)권 4~6단원. 「독서」「매체」 단원은 활동 중심이라 제외.
// - constraints 에는 소단원(학습 목표)을 넣어 AI 출제 범위를 좁힌다.
// - 교과서 지문은 저작권 때문에 쓰지 않고, AI가 같은 학습 목표의 지문을 새로 쓴다(시스템 프롬프트).
// ══════════════════════════════════════════════════════════

function ko(term: number, order: number, name: string, goals: string[], extra = ""): CurriculumUnit {
  const g = goals.map((s, i) => `${"①②③"[i]} ${s}`).join(" ");
  return { term, order, name, constraints: `학습 목표: ${g}.${extra ? ` ${extra}` : ""}` };
}

export const KOREAN_GRADE3_UNITS: CurriculumUnit[] = [
  ko(1, 1, "생생하게 표현해요", ["감각적 표현의 재미를 느끼며 시 감상하기", "표정과 몸짓, 목소리나 말투로 표현하기"], "감각적 표현(보는 것·듣는 것·만지는 것 등)을 찾는 문항 중심."),
  ko(1, 2, "분명하고 유창하게", ["문장의 짜임에 따라 문장을 바르게 읽고 쓰기", "글의 의미를 생각하며 소리 내어 읽기"], "'누가/무엇이 + 어찌하다/어떠하다' 문장 짜임 중심."),
  ko(1, 3, "짜임새 있는 글, 재미와 감동이 있는 글", ["짜임새 있는 문단 쓰기", "작품을 읽고 재미나 감동 표현하기"], "중심 문장과 뒷받침 문장 구분 문항 포함."),
  ko(1, 4, "중요한 내용을 찾아요", ["중요한 내용을 파악하며 듣기", "글을 읽고 중요한 내용 파악하기"]),
  ko(1, 5, "인물에게 마음을 전해요", ["인물의 성격을 파악하며 이야기 읽기", "마음을 전하는 글 쓰기"]),
  ko(1, 6, "자신 있게 읽고 써요", ["사실과 의견 구분하기", "쓰기 과정을 되돌아보고 쓰기를 계획하기"]),
  ko(2, 1, "경험과 관련지으며 이해해요", ["경험을 떠올리며 작품 감상하기", "중요한 내용 간추리기"]),
  ko(2, 2, "유창하게 읽고 발표해요", ["글을 유창하게 소리 내어 읽기", "글과 그림을 활용하여 표현하기"], "소리 내어 읽기는 지필로 평가하기 어려우므로 띄어 읽기·분위기 파악 문항으로 대신한다."),
  ko(2, 3, "정확하게 글을 써요", ["출처를 확인하며 글 읽기", "순서나 방법을 설명하는 글 쓰기"], "이어 주는 말(그리고, 그래서, 하지만 등)의 쓰임 문항 포함."),
  ko(2, 4, "서로 존중하며 대화해요", ["높임 표현을 바르게 사용하기", "대화 예절을 지키며 대화하기"], "높임 표현(-시-, 께서, 드리다, 진지 등) 바르게 고르기 문항 포함."),
  ko(2, 5, "사전으로 여는 세상", ["기준에 따라 낱말 분류하기", "국어사전 활용하기"], "국어사전에 실린 기본형(먹다, 예쁘다)과 낱말 순서(자음·모음 순서) 문항 포함."),
  ko(2, 6, "감상과 표현의 즐거움", ["재미나 감동을 느끼며 작품 감상하기", "의견을 제시하는 글 쓰기"]),
];

export const KOREAN_GRADE4_UNITS: CurriculumUnit[] = [
  ko(1, 1, "깊이 있게 읽어요", ["인물들의 관계와 이야기의 흐름 파악하기", "글의 내용 짐작하기"]),
  ko(1, 2, "서로 다른 의견", ["절차를 지키며 토의하기", "자신의 생각과 비교하며 글 읽기"]),
  ko(1, 3, "자세하게 살펴요", ["낱말의 의미 관계 알기", "대상을 관찰하여 보고하는 글 쓰기"], "비슷한말·반대말·상하 관계(포함하는 말) 문항 포함."),
  ko(1, 4, "뜻을 파악하며 읽어요", ["여러 가지로 해석되는 낱말 구분하기", "글의 중심 생각을 파악하며 읽기"], "소리는 같지만 뜻이 다른 낱말(눈·배·다리 등) 문항 포함."),
  ko(1, 5, "말과 글로 전하는 생각", ["자신 있게 발표하기", "독서 감상문 쓰기"]),
  ko(1, 6, "경험을 표현해요", ["원인과 결과를 생각하며 경험 말하기", "감각적 표현을 활용해 경험을 글로 표현하기"]),
  ko(2, 1, "비교하며 읽어요", ["현실 세계와 비교하며 작품 감상하기", "다른 의견이 담긴 글을 비교하며 읽기"]),
  ko(2, 2, "우리말 우리글", ["한글을 사랑하는 마음 지니기", "우리말 사용에 대해 보고하는 글 쓰기"], "한글의 창제 원리·특징, 외래어·외국어 대신 쓸 우리말 문항 포함. 역사적 사실은 정확해야 한다."),
  ko(2, 3, "의견을 모아서", ["문제 해결을 위한 토의하기", "제안하는 글 쓰기"], "제안하는 글의 짜임(문제 상황-제안-까닭) 문항 포함."),
  ko(2, 4, "책 속의 길을 따라", ["작품을 읽고 생각이나 느낌 나누기", "질문을 활용해 읽기 과정 되돌아보기"]),
  ko(2, 5, "오가는 마음", ["온라인 대화 예절을 지키며 대화하기", "읽는 이를 생각하며 편지 쓰기"]),
  ko(2, 6, "상상의 날개", ["원인과 결과를 생각하며 듣기", "이어질 내용을 상상해 쓰기"]),
];

export const KOREAN_GRADE5_UNITS: CurriculumUnit[] = [
  ko(1, 1, "대화를 나누어요", ["상대의 마음을 배려하며 대화하기", "생략된 내용을 짐작하며 대화하기"]),
  ko(1, 2, "체험한 일을 글로 써요", ["시간 표현을 활용해 글 쓰기", "기행문 쓰기"], "시간 표현(어제, -었-, -겠- 등)과 기행문의 요소(여정·견문·감상) 문항 포함."),
  ko(1, 3, "발표하고 질문해요", ["자료를 선별하여 발표하기", "궁금한 내용 질문하기"]),
  ko(1, 4, "대상을 설명해요", ["설명하는 글의 구조를 알고 요약하기", "대상을 설명하는 글 쓰기"], "비교·대조, 열거, 분류 등 설명 방법 문항 포함."),
  ko(1, 5, "의논하며 토의해요", ["다양한 관점의 글을 읽고 문제 해결에 활용하기", "다양한 관점을 나누고 협력하며 토의하기"]),
  ko(1, 6, "작품을 즐겨요", ["비유적 표현을 알고 시 낭송하기", "인상적인 부분을 중심으로 이야기 감상하기"], "직유(~처럼, ~같이)와 은유 구분 문항 포함."),
  ko(2, 1, "작품에 대한 의견을 나누어요", ["시를 읽고 인상적인 부분에 대한 의견 나누기", "이야기를 읽고 인상적인 부분에 대한 의견 나누기"]),
  ko(2, 2, "올바른 문장으로 글을 써요", ["올바른 문장을 구성해 글 쓰기", "매체를 고려해 글 쓰기"], "문장 성분의 호응(높임·시간·주어-서술어) 오류 고치기 문항 포함."),
  ko(2, 3, "표준어와 방언을 알아봐요", ["표준어와 방언을 알고 사용 상황 조사하기", "방언의 가치를 알고 방언이 나오는 작품 감상하기"], "방언 예시는 실제로 쓰이는 표현만 사용하고 지역을 틀리게 적지 않는다."),
  ko(2, 4, "의견을 조정해요", ["의견을 조정하며 토의하기", "토의를 통해 문제 해결하기"]),
  ko(2, 5, "추론하며 읽어요", ["글쓴이의 생각 파악하기", "글쓴이의 의도 파악하기"]),
  ko(2, 6, "작품을 감상해요", ["이야기의 구성 요소를 알고 감상하기", "극본의 구성 요소를 알고 감상하기"], "인물·사건·배경, 해설·지문·대사 문항 포함."),
];

export const KOREAN_GRADE6_UNITS: CurriculumUnit[] = [
  ko(1, 1, "자신의 삶과 관련지어 읽어요", ["인물이 추구하는 가치 파악하기", "인물이 추구하는 가치를 자신과 관련지으며 독서 감상문 쓰기"]),
  ko(1, 2, "바르게 고쳐 써요", ["글을 바르게 고쳐 쓰는 방법 알기", "자신이 쓴 글을 다른 사람과 공유하기"], "맞춤법·띄어쓰기·문장 호응 고쳐 쓰기 문항 포함. 맞춤법 정답은 표준국어대사전 기준."),
  ko(1, 3, "절차를 지키며 토론해요", ["토론의 절차를 알고 토론하기", "문제를 정하여 토론하기"], "토론 절차(주장 펼치기-반론하기-주장 다지기)와 근거의 타당성 문항 포함."),
  ko(1, 4, "상황에 맞게 표현해요", ["관용 표현을 이해하고 대화하기", "관용 표현을 활용해 견학 기록문 쓰기"], "관용 표현·속담은 실제로 쓰이는 것만, 뜻을 정확히."),
  ko(1, 5, "자신의 글쓰기 과정을 살펴봐요", ["적절한 근거를 제시하고 인용의 출처 밝히기", "자신의 글쓰기 과정 되돌아보기"]),
  ko(1, 6, "비판적으로 읽어요", ["내용의 타당성을 판단하며 읽기", "표현의 적절성을 판단하며 읽기"]),
  ko(2, 1, "깊이 있게 감상해요", ["작가의 의도를 짐작하며 시 감상하기", "작품을 읽고 이야기의 줄거리 간추리기"]),
  ko(2, 2, "궁금한 점을 해결해요", ["궁금한 내용을 질문하며 면담하기", "매체를 고려하여 면담하기"]),
  ko(2, 3, "보거나 듣고 판단해요", ["주장하는 말을 듣고 내용의 타당성 평가하기", "다양한 자료를 보고 내용의 타당성 평가하기"]),
  ko(2, 4, "소중한 우리말", ["고유어의 가치를 알고 활용하기", "우리말을 소중하게 여기는 태도 갖기"], "고유어·한자어·외래어 구분 문항 포함."),
  ko(2, 5, "언어와 소통", ["언어의 표현 효과 이해하기", "독자를 고려하며 글 쓰기"]),
  ko(2, 6, "시와 이야기로 표현해요", ["시 창작하기", "이야기로 표현하기"]),
];

export const KOREAN_UNITS_BY_GRADE: Record<number, CurriculumUnit[]> = {
  3: KOREAN_GRADE3_UNITS,
  4: KOREAN_GRADE4_UNITS,
  5: KOREAN_GRADE5_UNITS,
  6: KOREAN_GRADE6_UNITS,
};

// ══════════════════════════════════════════════════════════
// 영어 (2022 개정 3~6학년, 검정 교과서)
// 출판사마다 단원 이름과 순서가 달라서, 특정 교과서가 아닌 「의사소통 기능」 단위로 묶는다.
// 기능 목록은 교과서들에 공통으로 나오는 핵심 표현을 기준으로 정리했다
// (참고: 미래엔 2022 개정 영어 3~6 목차). 단원명에 대표 표현을 붙여 선생님이 자기 교과서 단원과 맞춰 고를 수 있게 한다.
// 듣기 문항은 아직 지원하지 않는다(음성 기능 필요).
// ══════════════════════════════════════════════════════════

function en(term: number, order: number, name: string, expressions: string, vocab: string): CurriculumUnit {
  return { term, order, name, constraints: `핵심 표현: ${expressions}. 어휘 범위: ${vocab}.` };
}

export const ENGLISH_GRADE3_UNITS: CurriculumUnit[] = [
  en(1, 1, "알파벳과 소리 (ABC)", "알파벳 대·소문자 이름과 첫소리", "알파벳 26자, 첫소리가 분명한 쉬운 낱말(apple, ball, cat 등)"),
  en(1, 2, "인사하고 소개하기 (Hi, I'm ~)", "Hello. / Hi, I'm Mina. / Nice to meet you.", "인사말, 이름"),
  en(1, 3, "지시하기 (Sit down, please)", "Sit down, please. / Stand up. / Open the door.", "교실 동작(sit, stand, open, close)"),
  en(1, 4, "물건 이름 묻기 (What's this?)", "What's this? / It's a pencil.", "학용품·주변 물건"),
  en(1, 5, "좋아하는 것 말하기 (I like ~)", "I like pizza. / Do you like apples? Yes, I do. / No, I don't.", "음식·과일"),
  en(1, 6, "가진 것 묻기 (Do you have ~?)", "Do you have a brush? / Yes, I do. / No, I don't.", "학용품·미술 도구"),
  en(2, 1, "수 세기 (How many ~?)", "How many dogs? / Three dogs.", "1~20 수, 동물"),
  en(2, 2, "나이 묻기 (How old are you?)", "How old are you? / I'm ten years old.", "1~20 수"),
  en(2, 3, "기분 말하기 (I'm happy)", "How are you? / I'm happy. / Are you sad?", "감정(happy, sad, angry, tired 등)"),
  en(2, 4, "할 수 있는 것 말하기 (I can ~)", "I can swim. / Can you skate? Yes, I can. / No, I can't.", "동작·운동"),
  en(2, 5, "색깔 묻기 (What color is it?)", "What color is it? / It's red.", "색깔"),
  en(2, 6, "날씨 말하기 (It's sunny)", "How's the weather? / It's sunny.", "날씨(sunny, rainy, cloudy, snowy, windy)"),
];

export const ENGLISH_GRADE4_UNITS: CurriculumUnit[] = [
  en(1, 1, "안부 묻기 (How are you?)", "How are you? / I'm fine, thank you.", "안부·감정"),
  en(1, 2, "가족 소개하기 (This is my ~)", "This is my dad. / Nice to meet you.", "가족"),
  en(1, 3, "사람 묻기 (Who is she?)", "Who is she? / She's my sister.", "가족·직업"),
  en(1, 4, "금지하기 (Don't ~, please)", "Don't run, please. / Okay. / Sorry.", "교실·공공장소 규칙"),
  en(1, 5, "제안하기 (Let's ~)", "Let's play soccer. / Sounds good. / Sorry, I can't.", "운동·놀이"),
  en(1, 6, "하고 있는 일 말하기 (I'm ~ing)", "What are you doing? / I'm cooking.", "일상 동작(-ing)"),
  en(2, 1, "시각 묻기 (What time is it?)", "What time is it? / It's seven o'clock.", "1~60 수, 하루 일과"),
  en(2, 2, "가격 묻기 (How much is it?)", "How much is it? / It's 500 won.", "물건, 큰 수(원)"),
  en(2, 3, "위치 말하기 (It's under the desk)", "Where is my cap? / It's under the desk.", "위치 전치사(in, on, under, by)"),
  en(2, 4, "물건 주인 확인하기 (Is this your ~?)", "Is this your shoe? / Yes, it is. / No, it isn't.", "옷·소지품"),
  en(2, 5, "요일 말하기 (It's Friday)", "What day is it? / It's Friday.", "요일"),
  en(2, 6, "생활 습관 말하기 (I ride my bike)", "What do you do on weekends? / I ride my bike.", "일상 활동"),
];

export const ENGLISH_GRADE5_UNITS: CurriculumUnit[] = [
  en(1, 1, "출신 말하기 (I'm from ~)", "Where are you from? / I'm from Korea.", "나라 이름"),
  en(1, 2, "허락 구하기 (Can I ~?)", "Can I take a picture? / Sure. / Sorry, you can't.", "일상 행동"),
  en(1, 3, "물건 주인 묻기 (Whose ~ is this?)", "Whose bottle is this? / It's Mina's.", "소지품, 소유격(-'s, mine, yours)"),
  en(1, 4, "좋아하는 과목 말하기 (My favorite ~ is ~)", "What's your favorite subject? / My favorite subject is P.E.", "과목"),
  en(1, 5, "음식 주문하기 (What would you like?)", "What would you like? / I'd like spaghetti.", "음식"),
  en(1, 6, "계획 말하기 (What will you do?)", "What will you do this summer? / I will visit my grandma.", "방학 활동, will"),
  en(2, 1, "지난 일 말하기 (I visited ~)", "What did you do last weekend? / I visited my grandpa.", "과거형 -ed 규칙 동사 중심"),
  en(2, 2, "외모 묘사하기 (He has ~ hair)", "What does he look like? / He has short curly hair.", "외모(hair, eyes, tall, short)"),
  en(2, 3, "집 안 말하기 (There is ~)", "Is there a bed in the bedroom? / There is a bed.", "방·가구"),
  en(2, 4, "하루 일과 말하기 (I get up at ~)", "What time do you get up? / I get up at 7.", "일과·시각"),
  en(2, 5, "길 묻기 (Where is the ~?)", "Where is the restaurant? / It's next to the bank.", "장소, 위치(next to, between, across from)"),
  en(2, 6, "계절 말하기 (What season do you like?)", "What season do you like? / I like spring.", "계절"),
];

export const ENGLISH_GRADE6_UNITS: CurriculumUnit[] = [
  en(1, 1, "학년 말하기 (I'm in the ~ grade)", "What grade are you in? / I'm in the sixth grade.", "서수(first~sixth)"),
  en(1, 2, "장래 희망 말하기 (I want to be ~)", "What do you want to be? / I want to be a cook.", "직업"),
  en(1, 3, "아픈 곳 말하기 (I have a ~)", "What's wrong? / I have a headache. / That's too bad.", "증상(headache, cold, fever, toothache)"),
  en(1, 4, "생일 묻기 (When is your birthday?)", "When is your birthday? / It's May 5th.", "월·서수 날짜"),
  en(1, 5, "가격 묻기 (How much are these ~?)", "How much are these shoes? / They're 20,000 won.", "옷·물건, 복수형, 큰 수"),
  en(1, 6, "알고 있는 것 말하기 (I know about ~)", "Do you know about Hangeul? / Yes, I know about it.", "문화·역사 소재"),
  en(2, 1, "길 찾기 (How can I get to ~?)", "How can I get to the museum? / Go straight and turn left.", "길 안내 표현, 장소"),
  en(2, 2, "비교하기 (-er than)", "I'm stronger than you. / Who is taller?", "비교급(-er) 규칙형 중심"),
  en(2, 3, "의견 묻기 (What do you think?)", "What do you think? / I think it's great.", "의견 표현"),
  en(2, 4, "빈도 말하기 (How often ~?)", "How often do you work out? / Twice a week.", "빈도(once, twice, every day)"),
  en(2, 5, "제안하기 (How about ~ing?)", "How about planting trees? / That's a good idea.", "환경·봉사 활동"),
  en(2, 6, "계획 말하기 (be going to)", "What are you going to do this afternoon? / I'm going to play baduk.", "여가 활동, be going to"),
];

export const ENGLISH_UNITS_BY_GRADE: Record<number, CurriculumUnit[]> = {
  3: ENGLISH_GRADE3_UNITS,
  4: ENGLISH_GRADE4_UNITS,
  5: ENGLISH_GRADE5_UNITS,
  6: ENGLISH_GRADE6_UNITS,
};

// ══════════════════════════════════════════════════════════
// 과목 공통
// ══════════════════════════════════════════════════════════

export const SUBJECT_NAMES = ["수학", "국어", "영어"] as const;
export type SubjectName = (typeof SUBJECT_NAMES)[number];

export function isSubjectName(s: unknown): s is SubjectName {
  return typeof s === "string" && (SUBJECT_NAMES as readonly string[]).includes(s);
}

export const CURRICULUM: Record<SubjectName, Record<number, CurriculumUnit[]>> = {
  수학: MATH_UNITS_BY_GRADE,
  국어: KOREAN_UNITS_BY_GRADE,
  영어: ENGLISH_UNITS_BY_GRADE,
};

/** 과목이 지원하는 학년 (오름차순) */
export function gradesFor(subject: SubjectName): number[] {
  return Object.keys(CURRICULUM[subject]).map(Number).sort((a, b) => a - b);
}

/** 데모 등 공개 화면용 — 제약(constraints) 없이 단원명만 */
export function unitsFor(
  subject: SubjectName,
  grade: number,
  term: number
): { term: number; order: number; name: string }[] {
  return (CURRICULUM[subject][grade] ?? [])
    .filter((u) => u.term === term)
    .map(({ term, order, name }) => ({ term, order, name }));
}
