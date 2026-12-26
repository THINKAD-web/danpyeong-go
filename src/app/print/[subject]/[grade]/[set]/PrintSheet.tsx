"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AppIcon } from "@/components/AppIcons";
import { FigureStem } from "@/components/QuestionFigure";
import { packColumns, partItems, shortChoices, type AnswerMode, type SheetItem, type SheetPart } from "@/lib/print-sheet";

const MARK = ["①", "②", "③", "④"];
const MM = 96 / 25.4;
const PAGE_W = 210 * MM;
// 단 높이(mm) — 아래 Page 의 여백·머리글·바닥글을 뺀 값
const COL = { first: 234, answers: 222, rest: 258 };
/** 문제 아래 여백(px). 수학은 계산할 자리를 둔다 */
const GAP = { math: 52, other: 30, answer: 14 };
const PARTS: [SheetPart, string][] = [["all", "20문제"], ["a", "10문제 A형"], ["b", "10문제 B형"]];
const ANSWERS: [AnswerMode, string][] = [["full", "해설까지"], ["short", "정답만"], ["none", "없음"]];

function Question({ q, no, roomy }: { q: SheetItem; no: number; roomy: boolean }) {
  return (
    <div data-q={q.id} className="flex gap-2" style={{ paddingBottom: roomy ? GAP.math : GAP.other }}>
      <span className="w-6 shrink-0 text-right text-[17px] font-bold leading-6">{no}</span>
      <div className="min-w-0 flex-1">
        <FigureStem small plain id={q.id} stem={q.stem} className="whitespace-pre-line text-[15px] font-medium leading-6" />
        <ol className={`mt-3 text-[15px] leading-6 ${shortChoices(q.choices) ? "grid grid-cols-2 gap-x-2 gap-y-1.5" : "space-y-1"}`}>
          {q.choices.map((c, i) => <li key={c} className="flex gap-1.5"><span>{MARK[i]}</span><span className="min-w-0">{c}</span></li>)}
        </ol>
      </div>
    </div>
  );
}

function Explanation({ q, no }: { q: SheetItem; no: number }) {
  return (
    <div data-a={q.id} className="text-[13px] leading-5" style={{ paddingBottom: GAP.answer }}>
      <p className="font-bold">{no}. {MARK[q.choices.indexOf(q.answer)]} {q.answer}</p>
      {q.label && <p className="text-ink/70">{q.label}</p>}
      <p className="whitespace-pre-line">{q.explanation}</p>
    </div>
  );
}

function Page({ head, foot, children }: { head: ReactNode; foot: string; children?: ReactNode }) {
  return (
    <section data-page className="relative mx-auto mb-6 h-[296mm] w-[210mm] overflow-hidden bg-white px-[13mm] pt-[11mm] text-ink shadow-[0_4px_24px_rgba(26,26,46,0.15)] [break-after:page] last:[break-after:auto] print:mb-0 print:shadow-none">
      {head}
      {children}
      <p className="absolute inset-x-[13mm] bottom-[8mm] flex justify-between text-[11px] text-ink/70"><span>단평GO · danpyeonggo.kr</span><span>{foot}</span></p>
    </section>
  );
}

const Columns = ({ cols }: { cols: ReactNode[] }) => (
  <div className="flex justify-between">
    {[0, 1].map((i) => <div key={i} className="w-[88mm]">{cols[i]}</div>)}
  </div>
);

function Choice<T extends string>({ name, options, value, onChange }: { name: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-bold">{name}</legend>
      <div className="mt-1.5 grid grid-cols-3 gap-2">
        {options.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`min-h-[48px] rounded-xl border-2 px-1 text-sm font-bold ${v === value ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`}>{label}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function PrintSheet({ head, title, review, subject, back, items }: { head: string; title: string; review: boolean; subject: string; back: string; items: SheetItem[] }) {
  const [part, setPart] = useState<SheetPart>("all");
  const [answers, setAnswers] = useState<AnswerMode>("full");
  const [heights, setHeights] = useState<Record<string, number> | null>(null);
  const [zoom, setZoom] = useState(1);
  const measure = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  // 글꼴이 다 온 뒤에 문제와 해설의 높이를 잰다
  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live || !measure.current) return;
      setHeights(Object.fromEntries([...measure.current.querySelectorAll<HTMLElement>("[data-q],[data-a]")].map((el) => [el.dataset.q ? `q${el.dataset.q}` : `a${el.dataset.a}`, el.getBoundingClientRect().height])));
    });
    return () => { live = false; };
  }, [items]);

  // 폰에서는 A4 한 장이 화면 폭에 맞게 줄여서 보여 준다 (인쇄는 실제 크기)
  useEffect(() => {
    const fit = () => frame.current && setZoom(Math.min(1, frame.current.clientWidth / PAGE_W));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const shown = partItems(items, part);
  const roomy = subject === "수학";
  const name = part === "all" ? title : `${title} (${part.toUpperCase()}형)`;
  const pack = (kind: "q" | "a", first: number) => packColumns(shown.map((q) => heights?.[kind + q.id] ?? 0), first * MM, COL.rest * MM, kind === "a" ? GAP.answer : roomy ? GAP.math : GAP.other);
  const qPages = heights ? pack("q", COL.first) : [];
  const aPages = !heights || answers === "none" ? [] : answers === "short" ? [[]] : pack("a", COL.answers);
  const total = qPages.length + aPages.length;
  const small = <div className="mb-[4mm] flex h-[8mm] items-center justify-between border-b border-ink/40 text-[13px] font-bold"><span>{head}</span><span>{name}</span></div>;

  return (
    <>
      <style>{"@page{size:A4 portrait;margin:0}@media print{html,body{background:#fff!important}body{padding:0!important;margin:0!important}}"}</style>
      <main className="px-4 pb-10 print:p-0">
        <div className="mx-auto max-w-2xl print:hidden">
          <div className="safe-top">
            <div className="flex h-14 items-center gap-1">
              <Link href="/print" aria-label="인쇄용 학습지 목록으로" className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center"><AppIcon name="back" /></Link>
              <p className="truncate text-lg font-bold">인쇄용 학습지</p>
            </div>
          </div>
          <p className="text-sm font-bold text-brand">{head}</p>
          <h1 className="text-2xl font-bold">{title}</h1>
          <div className="mt-4 space-y-4">
            {!review && <Choice name="문제" options={PARTS} value={part} onChange={setPart} />}
            <Choice name="정답지" options={ANSWERS} value={answers} onChange={setAnswers} />
            <button type="button" disabled={!heights} onClick={() => window.print()} className="card min-h-[56px] w-full bg-brand px-5 text-lg font-bold text-white disabled:opacity-50">
              {heights ? `인쇄하기 (A4 ${total}장)` : "준비하고 있어요"}
            </button>
            <p className="text-sm text-ink/70">
              인쇄 창에서 &lsquo;PDF로 저장&rsquo;을 고르면 파일로 보관할 수 있어요. 카카오톡에서 열었다면 크롬이나 사파리로 다시 열어 주세요.
            </p>
            <p><Link href={back} className="text-sm font-bold text-brand underline underline-offset-4">화면에서 바로 풀기</Link></p>
          </div>
        </div>

        <div ref={frame} className="mx-auto mt-6 max-w-[210mm] print:mt-0 print:max-w-none">
          <div data-sheet style={{ "--z": zoom } as CSSProperties} className="[zoom:var(--z)] print:[zoom:1]">
            {qPages.map((cols, p) => (
              <Page
                key={`q${p}`}
                foot={`${p + 1} / ${total}`}
                head={p > 0 ? small : (
                  <header className="mb-[5mm] h-[30mm]">
                    <div className="flex items-end justify-between border-b-2 border-ink pb-2">
                      <div className="min-w-0"><p className="text-[13px] font-bold">{head}</p><p className="text-[22px] font-bold leading-8">{name}</p></div>
                      <p className="shrink-0 whitespace-nowrap text-[15px] font-bold">점수 <span className="inline-block w-[16mm] border-b border-ink/60" /> / {shown.length}문제</p>
                    </div>
                    <p className="mt-3 flex justify-end gap-4 text-[14px]">
                      {[["학년", 10], ["반", 10], ["번", 10]].map(([t, w]) => <span key={t} className="whitespace-nowrap"><span className="inline-block border-b border-ink/60" style={{ width: `${w}mm` }} /> {t}</span>)}
                      <span className="whitespace-nowrap">이름 <span className="inline-block w-[34mm] border-b border-ink/60" /></span>
                    </p>
                  </header>
                )}
              >
                <Columns cols={cols.map((ids) => ids.map((i) => <Question key={shown[i].id} q={shown[i]} no={i + 1} roomy={roomy} />))} />
              </Page>
            ))}
            {aPages.map((cols, p) => (
              <Page
                key={`a${p}`}
                foot={`${qPages.length + p + 1} / ${total}`}
                head={p > 0 ? small : (
                  <header className="mb-[4mm] h-[43mm]">
                    <div className="border-b-2 border-ink pb-1"><p className="text-[13px] font-bold">{head} · {name}</p><p className="text-[20px] font-bold leading-7">{answers === "full" ? "정답과 해설" : "정답"}</p></div>
                    <ol className="mt-3 grid grid-cols-10 border-l border-t border-ink/60 text-center text-[14px] leading-6">
                      {shown.map((q, i) => <li key={q.id} className="border-b border-r border-ink/60"><span className="font-bold">{i + 1}</span> {MARK[q.choices.indexOf(q.answer)]}</li>)}
                    </ol>
                  </header>
                )}
              >
                <Columns cols={cols.map((ids) => ids.map((i) => <Explanation key={shown[i].id} q={shown[i]} no={i + 1} />))} />
              </Page>
            ))}
          </div>
        </div>

        {/* 높이를 재는 자리 — 실제 단과 같은 폭으로 그리고 보이지 않게 둔다 */}
        <div className="h-0 overflow-hidden print:hidden" aria-hidden>
          <div ref={measure} className="invisible w-[88mm]">
            {items.map((q) => <Question key={q.id} q={q} no={20} roomy={roomy} />)}
            {items.map((q) => <Explanation key={q.id} q={q} no={20} />)}
          </div>
        </div>
      </main>
    </>
  );
}
