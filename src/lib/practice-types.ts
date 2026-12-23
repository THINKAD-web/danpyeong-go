// 공개 연습 문제의 타입·라벨 — 클라이언트 컴포넌트가 import 해도 문항 JSON 전체가 번들에 들어가지 않도록
// practice-bank.ts(데이터 import)와 분리해 둔다.

export type Level = "E" | "M" | "H";
export const LEVEL_LABEL: Record<Level, string> = { E: "쉬움", M: "보통", H: "어려움" };

export type PracticeItem = {
  id: string;
  stem: string;
  answer: string;
  distractors: string[];
  explanation: string;
  level: Level;
};

export type UnitSummary = {
  term: number;
  order: number;
  name: string;
  total: number;
  byLevel: Record<Level, number>;
};
