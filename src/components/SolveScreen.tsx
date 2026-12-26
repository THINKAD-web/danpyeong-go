"use client";

import { useEffect, useRef } from "react";
import type { PracticeItem } from "@/lib/practice-types";
import { AppIcon } from "./AppIcons";
import { FigureStem } from "./QuestionFigure";
import { ReportQuestion } from "./ReportQuestion";

const MARK = ["①", "②", "③", "④"];

/** 한 문제씩 푸는 화면 — 고르면 바로 정답과 해설이 나온다. 오늘의 5문제와 지난 학년 총정리가 함께 쓴다 */
export function SolveScreen({ items, idx, answered, label, onClose, onPick, onNext }: {
  items: (PracticeItem & { choices: string[] })[];
  idx: number;
  answered: string | undefined;
  label: string;
  onClose: () => void;
  onPick: (choice: string) => void;
  onNext: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0); // 최신 크롬은 Promise 를 돌려주므로 effect 의 반환값이 되지 않게 중괄호로 감싼다
  }, [idx]);
  const q = items[idx];

  return (
    <div ref={scroller} className="fixed inset-0 z-50 overflow-y-auto bg-app">
      <div className="mx-auto max-w-2xl px-4 pb-10">
        <div className="safe-top sticky top-0 z-10 -mx-4 bg-app px-4">
          <div className="flex h-14 items-center gap-2">
            <button type="button" aria-label="그만 풀기" onClick={onClose} className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center"><AppIcon name="close" /></button>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-ink/10" aria-hidden><div className="h-full rounded-full bg-brand transition-all duration-300" style={{ width: `${((idx + (answered ? 1 : 0)) / items.length) * 100}%` }} /></div>
            <span className="ml-1 shrink-0 text-sm font-bold tabular-nums text-ink/70">{idx + 1} / {items.length}</span>
          </div>
        </div>
        <p className="mt-2 text-sm font-bold text-brand">{label}</p>
        <FigureStem as="h1" id={q.id} stem={q.stem} className="mt-2 whitespace-pre-line text-xl font-bold leading-relaxed" />
        <ul className="mt-6 space-y-3">
          {q.choices.map((c, i) => {
            const tone = !answered ? "border-ink/20 bg-white hover:border-brand" : c === q.answer ? "border-green-600 bg-green-50 text-green-800" : c === answered ? "border-coral bg-coral/10 text-[#b3261e]" : "border-ink/10 bg-white text-ink/50";
            return (
              <li key={c}>
                <button type="button" data-choice disabled={!!answered} onClick={() => onPick(c)} className={`min-h-[60px] w-full rounded-2xl border-2 px-4 py-2.5 text-left font-bold transition active:scale-[0.98] ${tone}`}>
                  <span className="mr-2">{MARK[i]}</span>{c}{answered && c === q.answer && <span className="ml-2">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {answered && (
          <div className="mt-5">
            <div aria-live="polite" className={`rounded-2xl p-4 ${answered === q.answer ? "bg-mint/25" : "bg-coral/15"}`}>
              <p className="text-lg font-bold">{answered === q.answer ? "정답이에요!" : `아쉬워요. 정답은 「${q.answer}」예요.`}</p>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-ink/80">{q.explanation}</p>
              <ReportQuestion itemId={q.id} />
            </div>
            <button type="button" onClick={onNext} className="card mt-4 min-h-[56px] w-full bg-brand px-5 text-lg font-bold text-white">{idx + 1 < items.length ? "다음 문제" : "결과 보기"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
