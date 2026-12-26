// ============================================================
// 공개 연습 문제 은행 — 선생님 코드 없이 학생·학부모가 바로 푸는 문제
//
// - 저장: 레포 안 정적 JSON (DB 사용 안 함)
//   · prisma/demo-samples/{과목}-{학년}.json  — 기존 데모 샘플(난이도 표시 없음 → 보통)
//   · src/data/practice/{과목}-{학년}.json    — 공개 연습용으로 추가한 문항 (l: E/M/H)
// - 형식: { "학기-순서": [{ s: 지시문, a: 정답, d: [오답 3개], e: 해설, l?: "E"|"M"|"H" }] }
// - 서빙: /practice 페이지가 빌드 때 정적으로 생성(SSG). 채점은 브라우저에서 하므로 운영 DB 쓰기 없음.
//   공개 연습은 시험이 아니라 자기주도 학습이라 정답이 페이지 데이터에 들어가도 괜찮다.
// - 검증: npm run verify:practice-bank
// ============================================================

import { CURRICULUM, SUBJECT_NAMES, type CurriculumUnit, type SubjectName } from "./curriculum";

import demoKo3 from "../../prisma/demo-samples/국어-3.json";
import demoKo4 from "../../prisma/demo-samples/국어-4.json";
import demoKo5 from "../../prisma/demo-samples/국어-5.json";
import demoKo6 from "../../prisma/demo-samples/국어-6.json";
import demoEn3 from "../../prisma/demo-samples/영어-3.json";
import demoEn4 from "../../prisma/demo-samples/영어-4.json";
import demoEn5 from "../../prisma/demo-samples/영어-5.json";
import demoEn6 from "../../prisma/demo-samples/영어-6.json";
import pMa3 from "../data/practice/수학-3.json";
import pMa4 from "../data/practice/수학-4.json";
import pMa5 from "../data/practice/수학-5.json";
import pMa6 from "../data/practice/수학-6.json";
import pKo3 from "../data/practice/국어-3.json";
import pKo4 from "../data/practice/국어-4.json";
import pKo5 from "../data/practice/국어-5.json";
import pKo6 from "../data/practice/국어-6.json";
import pEn3 from "../data/practice/영어-3.json";
import pEn4 from "../data/practice/영어-4.json";
import pEn5 from "../data/practice/영어-5.json";
import pEn6 from "../data/practice/영어-6.json";
// 2026-12-23 추가분(단원당 20문항으로 확충, 상황·수수께끼·탐정형 등 다양한 유형)
import xKo3 from "../data/practice/국어-3-x.json";
import xKo4 from "../data/practice/국어-4-x.json";
import xKo5 from "../data/practice/국어-5-x.json";
import xKo6 from "../data/practice/국어-6-x.json";
import xEn3 from "../data/practice/영어-3-x.json";
import xEn4 from "../data/practice/영어-4-x.json";
import xEn5 from "../data/practice/영어-5-x.json";
import xEn6 from "../data/practice/영어-6-x.json";

import type { Level, PracticeItem, UnitSummary } from "./practice-types";
export { LEVEL_LABEL, type Level, type PracticeItem, type UnitSummary } from "./practice-types";

export type RawPracticeItem = { s: string; a: string; d: string[]; e: string; l?: string };
type RawFile = Record<string, RawPracticeItem[]>;

// 5·6학년 수학은 공개 문제에만 있다. CURRICULUM 에 넣으면 선생님의 AI 출제·DB 단원까지 열리므로 여기서만 더한다.
const MATH5_UNITS = [
  ["자연수의 혼합 계산", "약수와 배수", "대응 관계", "약분과 통분", "분수의 덧셈과 뺄셈", "다각형의 둘레와 넓이"],
  ["수의 범위와 올림, 버림, 반올림", "분수의 곱셈", "합동과 대칭", "소수의 곱셈", "직육면체와 정육면체", "평균과 가능성"],
];
const MATH6_UNITS = [
  ["분수의 나눗셈", "각기둥과 각뿔", "소수의 나눗셈", "비와 비율", "여러 가지 그래프", "직육면체의 겉넓이와 부피"],
  ["분수의 나눗셈", "공간과 입체", "소수의 나눗셈", "비례식과 비례배분", "원의 둘레와 넓이", "원기둥, 원뿔, 구"],
];
const unitList = (terms: string[][]) => terms.flatMap((names, t) => names.map((name, i) => ({ term: t + 1, order: i + 1, name })));
export const PRACTICE_UNITS: Record<SubjectName, Record<number, Pick<CurriculumUnit, "term" | "order" | "name">[]>> = {
  ...CURRICULUM,
  수학: { ...CURRICULUM["수학"], 5: unitList(MATH5_UNITS), 6: unitList(MATH6_UNITS) },
};

export const SUBJECT_SLUG: Record<SubjectName, string> = { 수학: "math", 국어: "korean", 영어: "english" };
export function subjectFromSlug(slug: string): SubjectName | null {
  return SUBJECT_NAMES.find((s) => SUBJECT_SLUG[s] === slug) ?? null;
}

/** 과목·학년 → [출처, 파일] (출처 접두어는 문항 id 에 들어가 중복 없이 고정된다) */
export const PRACTICE_SOURCES: Record<SubjectName, Record<number, [string, RawFile][]>> = {
  수학: { 3: [["p", pMa3]], 4: [["p", pMa4]], 5: [["p", pMa5]], 6: [["p", pMa6]] },
  국어: {
    3: [["s", demoKo3], ["p", pKo3], ["x", xKo3]],
    4: [["s", demoKo4], ["p", pKo4], ["x", xKo4]],
    5: [["s", demoKo5], ["p", pKo5], ["x", xKo5]],
    6: [["s", demoKo6], ["p", pKo6], ["x", xKo6]],
  },
  영어: {
    3: [["s", demoEn3], ["p", pEn3], ["x", xEn3]],
    4: [["s", demoEn4], ["p", pEn4], ["x", xEn4]],
    5: [["s", demoEn5], ["p", pEn5], ["x", xEn5]],
    6: [["s", demoEn6], ["p", pEn6], ["x", xEn6]],
  },
};

function toLevel(l: string | undefined): Level {
  return l === "E" || l === "H" ? l : "M";
}

/**
 * 화면에 밑줄을 그릴 수 없으므로 기존 데모 샘플의 "밑줄 친 '쓰다' … <쓰다>" 표기를
 * 따옴표 표기로 바꿔 보여 준다. (원본 데모 JSON 은 운영 DB 반영본이라 수정하지 않음)
 */
export function sanitizeStem(s: string): string {
  return s.replace(/밑줄\s*친\s*/g, "").replace(/<([^<>\n]+)>/g, "'$1'");
}

export function getUnitItems(subject: SubjectName, grade: number, term: number, order: number): PracticeItem[] {
  const key = `${term}-${order}`;
  const out: PracticeItem[] = [];
  for (const [src, file] of PRACTICE_SOURCES[subject][grade] ?? []) {
    (file[key] ?? []).forEach((q, i) => {
      out.push({
        id: `${SUBJECT_SLUG[subject]}-${grade}-${key}-${src}${i + 1}`,
        stem: sanitizeStem(q.s),
        answer: q.a,
        distractors: q.d,
        explanation: q.e,
        level: toLevel(q.l),
      });
    });
  }
  return out;
}

/** 문항 id(예: math-3-1-2-p5)로 문항과 단원을 찾는다 */
export function findPracticeItem(id: string): { item: PracticeItem; unitKey: string; label: string } | null {
  const [, slug, g, t, o] = /^([a-z]+)-(\d)-(\d)-(\d+)-[a-z]\d+$/.exec(id) ?? [];
  const subject = slug && subjectFromSlug(slug);
  if (!subject) return null;
  const item = getUnitItems(subject, +g, +t, +o).find((i) => i.id === id);
  const unit = PRACTICE_UNITS[subject][+g]?.find((u) => u.term === +t && u.order === +o);
  if (!item || !unit) return null;
  return { item, unitKey: `${slug}/${g}/${t}-${o}`, label: `${subject} ${g}학년 ${t}학기 ${o}. ${unit.name}` };
}

export type PracticeIndex = Record<SubjectName, Record<number, UnitSummary[]>>;

/** 과목·학년·단원별 문항 수 (목록 화면용, 정답 데이터 없음) */
export function getPracticeIndex(): PracticeIndex {
  const index = {} as PracticeIndex;
  for (const subject of SUBJECT_NAMES) {
    index[subject] = {};
    for (const [gradeKey, units] of Object.entries(PRACTICE_UNITS[subject])) {
      const grade = Number(gradeKey);
      index[subject][grade] = units.map((u) => {
        const items = getUnitItems(subject, grade, u.term, u.order);
        const byLevel: Record<Level, number> = { E: 0, M: 0, H: 0 };
        for (const it of items) byLevel[it.level]++;
        return { term: u.term, order: u.order, name: u.name, total: items.length, byLevel };
      });
    }
  }
  return index;
}

export function practiceTotal(index: PracticeIndex = getPracticeIndex()): number {
  let n = 0;
  for (const s of SUBJECT_NAMES) for (const units of Object.values(index[s])) for (const u of units) n += u.total;
  return n;
}

/** SSG 경로 목록 */
export function allPracticeParams(): { subject: string; grade: string; unit: string }[] {
  const out: { subject: string; grade: string; unit: string }[] = [];
  for (const subject of SUBJECT_NAMES) {
    for (const [gradeKey, units] of Object.entries(PRACTICE_UNITS[subject])) {
      for (const u of units) {
        out.push({ subject: SUBJECT_SLUG[subject], grade: gradeKey, unit: `${u.term}-${u.order}` });
      }
    }
  }
  return out;
}
