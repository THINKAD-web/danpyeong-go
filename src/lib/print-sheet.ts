// 인쇄용 학습지 — 문제 고르기와 쪽 나누기. 화면과 인쇄가 같도록 문제 높이를 재서 A4 두 단에 직접 나눠 담는다.
import type { Level, PracticeItem } from "./practice-types";

export type SheetItem = PracticeItem & { choices: string[]; label?: string };
export type SheetPart = "all" | "a" | "b";
export type AnswerMode = "full" | "short" | "none";

const ORDER: Record<Level, number> = { E: 0, M: 1, H: 2 };
export const byLevel = <T extends { level: Level }>(items: T[]) => [...items].sort((a, b) => ORDER[a.level] - ORDER[b.level]);

/** A형·B형은 난이도 순서로 하나씩 번갈아 나눈다 → 두 장의 문제가 겹치지 않고 난이도가 비슷하다 */
export const partItems = <T>(sorted: T[], part: SheetPart) => (part === "all" ? sorted : sorted.filter((_, i) => i % 2 === (part === "a" ? 0 : 1)));

/** 보기가 짧으면 두 칸씩 놓는다 (한글은 1, 숫자·영어는 0.6 글자로 셈) */
export function shortChoices(choices: string[]): boolean {
  return choices.every((c) => [...c].reduce((w, ch) => w + (/[\x20-\x7e]/.test(ch) ? 0.6 : 1), 0) <= 8.5);
}

/**
 * 높이 목록을 [쪽][단] = 번호들 로 나눈다. 첫 쪽은 이름 칸이 있어 짧다.
 * 높이에는 아래 여백 gap 이 들어 있고, 단의 마지막 문제는 여백 없이도 들어가면 넣는다.
 * 문제 하나는 나누지 않는다. 한 단보다 긴 문제는 혼자 한 단을 쓴다.
 */
export function packColumns(heights: number[], first: number, rest: number, gap = 0): number[][][] {
  const pages: number[][][] = [[[]]];
  let used = 0;
  heights.forEach((h, i) => {
    const page = pages[pages.length - 1];
    const col = page[page.length - 1];
    if (col.length && used + h - gap > (pages.length === 1 ? first : rest)) {
      if (page.length < 2) page.push([i]);
      else pages.push([[i]]);
      used = h;
    } else {
      col.push(i);
      used += h;
    }
  });
  return pages;
}
