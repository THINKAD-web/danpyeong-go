"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { FigureStem } from "@/components/QuestionFigure";
import { ReportQuestion } from "@/components/ReportQuestion";
import { LEVEL_LABEL, type Level, type PracticeItem } from "@/lib/practice-types";
import { drawPracticeResultCard } from "@/lib/result-card";
import { resultTier } from "@/lib/result-tier";
import { shareImage } from "@/lib/share-image";
import { readPracticeWrong, savePracticeRecord, savePracticeWrong } from "../../../practice-records";

type LevelFilter = "ALL" | Level;
type Card = { item: PracticeItem; choices: string[] };
type Phase = "setup" | "solve" | "result";

const CHOICE_MARK = ["①", "②", "③", "④"];
const LEVEL_TONE: Record<Level, string> = { E: "bg-mint/40", M: "bg-sun/40", H: "bg-coral/20" };

const CHEERS = ["정답이에요!", "좋아요, 맞았어요!", "딩동댕! 정답!", "멋져요, 정답이에요!"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function toCards(items: PracticeItem[]): Card[] {
  return items.map((item) => ({ item, choices: shuffle([item.answer, ...item.distractors]) }));
}

/**
 * 공개 문제 풀이 — 모든 채점은 브라우저에서 한다(서버 요청·DB 기록 없음).
 * 보기 섞기는 하이드레이션 불일치를 피하려고 '시작' 버튼을 누를 때만 한다.
 */
export default function PracticePlayer({
  unitKey,
  title,
  label,
  backHref,
  items,
}: {
  unitKey: string;
  title: string;
  label: string;
  backHref: string;
  items: PracticeItem[];
}) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [level, setLevel] = useState<LevelFilter>("ALL");
  const [size, setSize] = useState(10);
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [recent, setRecent] = useState<Set<string>>(new Set());
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  // 틀린 문제만 다시 푸는 회차 — 단원 점수에 넣지 않는다
  const [retry, setRetry] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const topRef = useRef<HTMLDivElement>(null);

  const counts: Record<LevelFilter, number> = {
    ALL: items.length,
    E: items.filter((i) => i.level === "E").length,
    M: items.filter((i) => i.level === "M").length,
    H: items.filter((i) => i.level === "H").length,
  };
  const pool = level === "ALL" ? items : items.filter((i) => i.level === level);
  const sizeOptions = [5, 10, 20].filter((n) => n < pool.length);

  useEffect(() => {
    if (phase !== "setup") topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [phase, idx]);

  // 공부 기록 화면의 '틀린 문제 다시 풀기'로 들어온 경우. 문제가 바뀌어 남은 것이 없으면 평소 화면 그대로
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("retry") !== "wrong") return;
    const ids = new Set(readPracticeWrong()[unitKey]);
    const wrong = items.filter((i) => ids.has(i.id));
    if (wrong.length) begin(toCards(shuffle(wrong)), true);
  }, [unitKey, items]);

  function begin(next: Card[], isRetry: boolean) {
    setRetry(isRetry);
    setShareMsg("");
    setCards(next);
    setIdx(0);
    setPicked({});
    setStreak(0);
    setBestStreak(0);
    setPhase("solve");
  }

  function start() {
    // 바로 전에 푼 문제는 뒤로 미뤄 '다른 문제로'를 누르면 새 문제가 먼저 나오게 한다
    const fresh = shuffle(pool.filter((i) => !recent.has(i.id)));
    const seen = shuffle(pool.filter((i) => recent.has(i.id)));
    const chosen = [...fresh, ...seen].slice(0, Math.min(size, pool.length));
    setRecent(new Set(chosen.map((i) => i.id)));
    begin(toCards(chosen), false);
  }

  function retryWrong() {
    const wrong = cards.filter((c) => picked[c.item.id] !== c.item.answer).map((c) => c.item);
    begin(toCards(shuffle(wrong)), true);
  }

  const card = cards[idx];
  const answered = card ? picked[card.item.id] : undefined;
  const isRight = !!card && answered === card.item.answer;
  const correctCount = cards.filter((c) => picked[c.item.id] === c.item.answer).length;
  const score = cards.length ? Math.round((correctCount / cards.length) * 100) : 0;
  const wrongCount = cards.length - correctCount;

  function next() {
    if (idx + 1 < cards.length) {
      setIdx(idx + 1);
    } else {
      const right = (c: Card) => picked[c.item.id] === c.item.answer;
      savePracticeRecord(unitKey, score, correctCount, cards.length, retry);
      savePracticeWrong(unitKey, cards.filter(right).map((c) => c.item.id), cards.filter((c) => !right(c)).map((c) => c.item.id));
      setPhase("result");
    }
  }

  async function shareCard() {
    try {
      const file = await drawPracticeResultCard({ label, title, score, correct: correctCount, count: cards.length, image: resultTier(score).img });
      const how = await shareImage(file, `${label} 「${title}」 ${score}점! danpyeonggo.kr/practice`);
      setShareMsg(how === "saved" ? "결과 카드를 저장했어요. 카톡에 사진을 첨부해 보내세요." : "");
    } catch {
      setShareMsg("카드를 만들지 못했어요. 화면을 캡처해 주세요.");
    }
  }

  return (
    <main className="mx-auto min-h-[100dvh] max-w-2xl px-4 pb-32 sm:px-6 md:min-h-screen md:pb-0 md:pt-8">
      <div ref={topRef} className="scroll-mt-4" />
      {/* 폰: 풀이 중에는 닫기와 진행률만 남긴다 */}
      <div className="sticky top-0 z-20 -mx-4 bg-app px-4 safe-top sm:-mx-6 sm:px-6 md:hidden">
        <div className="flex h-14 items-center gap-2">
          <Link href={backHref} aria-label="단원 목록으로" className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center">
            <AppIcon name={phase === "solve" ? "close" : "back"} />
          </Link>
          {phase === "solve" ? (
            <>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-ink/10" aria-hidden>
                <div
                  className="h-full rounded-full bg-brand transition-all duration-300"
                  style={{ width: `${((idx + (answered ? 1 : 0)) / cards.length) * 100}%` }}
                />
              </div>
              <span className="ml-1 shrink-0 text-sm font-bold tabular-nums text-ink/70">
                {idx + 1} / {cards.length}
              </span>
            </>
          ) : (
            <p className="truncate text-lg font-bold">{phase === "result" ? "결과" : title}</p>
          )}
        </div>
      </div>
      <nav className="mb-6 hidden md:flex items-center justify-between gap-3">
        <Link href={backHref} className="text-sm font-bold text-ink/60 hover:text-brand">
          ← 단원 목록
        </Link>
        <Link href="/" className="font-display text-xl font-bold text-brandink">
          단평<span className="text-coral">GO</span>
        </Link>
      </nav>

      <header className={phase === "setup" ? "pt-2 md:pt-0" : "hidden md:block"}>
        <p className="text-sm font-bold text-brand">{label}</p>
        <h1 className="max-md:sr-only font-display mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
      </header>

      {phase === "setup" && (
        <section className="card mt-6 space-y-5 p-5 sm:p-6">
          <div>
            <p className="text-sm font-bold text-ink/70">난이도</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["ALL", "E", "M", "H"] as LevelFilter[]).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  disabled={counts[lv] === 0}
                  onClick={() => setLevel(lv)}
                  aria-pressed={level === lv}
                  className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-sm font-bold transition disabled:opacity-40 ${
                    level === lv ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white hover:border-brand"
                  }`}
                >
                  {lv === "ALL" ? "전체" : LEVEL_LABEL[lv]} <span className="text-ink/40">({counts[lv]})</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-ink/70">문항 수</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[...sizeOptions, pool.length].map((n) => {
                const active = Math.min(size, pool.length) === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSize(n)}
                    aria-pressed={active}
                    className={`min-h-[44px] min-w-[72px] rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
                      active ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white hover:border-brand"
                    }`}
                  >
                    {n === pool.length ? `전부 (${n})` : `${n}문항`}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={start}
            disabled={pool.length === 0}
            className="card hidden w-full min-h-[52px] bg-brand px-5 py-3.5 text-base font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50 md:block"
          >
            문제 풀기 시작
          </button>
          <div className="fixed inset-x-0 bottom-0 z-30 bg-app md:hidden">
            <div className="safe-bottom">
              <div className="px-4 pb-5 pt-2">
                <button
                  type="button"
                  onClick={start}
                  disabled={pool.length === 0}
                  className="card min-h-[56px] w-full bg-brand text-lg font-bold text-white disabled:opacity-50"
                >
                  {Math.min(size, pool.length)}문항 풀기 시작
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-ink/50">
            답을 고르면 바로 정답과 해설을 보여 줘요. 점수와 기록은 이 기기에만 남고, 선생님께 전송되지 않아요.
          </p>
          <Link href={`/print/${unitKey}`} prefetch={false} className="flex min-h-[44px] items-center gap-2 text-sm font-bold text-brand">
            <AppIcon name="print" className="h-5 w-5" /> 종이로 인쇄하기
          </Link>
        </section>
      )}

      {phase === "solve" && card && (
        <section className={`mt-1 md:mt-6 ${answered ? "pb-40 md:pb-0" : ""}`} data-qcount={cards.length}>
          <div className="flex min-h-[24px] items-center md:min-h-0 justify-between text-sm font-bold text-ink/60">
            <span className="hidden md:inline">
              {idx + 1} / {cards.length}
            </span>
            <span className="flex w-full flex-row-reverse items-center justify-between gap-2 md:w-auto md:flex-row">
              {streak >= 2 && (
                <span className="rounded-full bg-sun/50 px-2 py-0.5 text-xs text-ink" aria-live="polite">
                  🔥 {streak}연속 정답
                </span>
              )}
              맞힌 문제 {correctCount}개
            </span>
          </div>
          <div className="mt-2 hidden h-2 md:block overflow-hidden rounded-full bg-ink/10" aria-hidden>
            <div className="h-full bg-brand transition-all" style={{ width: `${((idx + (answered ? 1 : 0)) / cards.length) * 100}%` }} />
          </div>

          <article className="mt-2 md:card md:mt-4 md:p-6">
            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold ${LEVEL_TONE[card.item.level]}`}>
              {LEVEL_LABEL[card.item.level]}
            </span>
            <FigureStem id={card.item.id} stem={card.item.stem} className="mt-2 whitespace-pre-line text-xl font-bold leading-relaxed md:text-base md:leading-relaxed">
              <span className="mr-1 hidden font-display text-xl text-brand md:inline">{idx + 1}.</span>
            </FigureStem>
            <ul className="mt-6 space-y-3 md:mt-4 md:space-y-2">
              {card.choices.map((c, i) => {
                const isAnswer = c === card.item.answer;
                const isPicked = answered === c;
                const tone = !answered
                  ? "border-ink/20 bg-white hover:border-brand"
                  : isAnswer
                    ? "border-green-600 bg-green-50 text-green-800"
                    : isPicked
                      ? "border-coral bg-coral/10 text-coral"
                      : "border-ink/10 bg-white text-ink/40";
                return (
                  <li key={c}>
                    <button
                      type="button"
                      data-choice
                      disabled={!!answered}
                      onClick={() => {
                        setPicked((p) => ({ ...p, [card.item.id]: c }));
                        const nextStreak = c === card.item.answer ? streak + 1 : 0;
                        setStreak(nextStreak);
                        setBestStreak((b) => Math.max(b, nextStreak));
                      }}
                      className={`w-full min-h-[60px] rounded-2xl border-2 px-4 py-2.5 text-left text-base font-bold transition active:scale-[0.98] md:min-h-[48px] md:rounded-xl md:text-sm ${tone}`}
                    >
                      <span className="mr-2">{CHOICE_MARK[i]}</span>
                      {c}
                      {answered && isAnswer && <span className="ml-2">✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>

            {answered && (
              <div
                data-explanation
                className={`mt-4 hidden rounded-xl px-4 py-3 text-sm md:block ${answered === card.item.answer ? "bg-mint/30" : "bg-coral/10"}`}
              >
                <p className="font-bold">
                  {answered === card.item.answer
                    ? `⭕ ${CHEERS[idx % CHEERS.length]}${streak >= 3 ? ` ${streak}문제 연속이에요!` : ""}`
                    : `❌ 아쉬워요. 정답은 「${card.item.answer}」예요.`}
                </p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-ink/80">{card.item.explanation}</p>
                <ReportQuestion itemId={card.item.id} />
              </div>
            )}
          </article>

          {answered && (
            <button
              type="button"
              onClick={next}
              className="card mt-4 hidden w-full min-h-[52px] bg-brand font-bold text-white transition hover:-translate-y-0.5 md:block"
            >
              {idx + 1 < cards.length ? "다음 문제 →" : "결과 보기"}
            </button>
          )}

          {/* 폰: 채점 결과와 해설이 아래에서 올라온다 */}
          {answered && (
            <div
              key={card.item.id}
              className={`app-sheet fixed inset-x-0 bottom-0 z-30 rounded-t-3xl shadow-[0_-6px_24px_rgba(26,26,46,0.14)] md:hidden ${
                isRight ? "bg-[#d9f7e3]" : "bg-[#ffe3e0]"
              }`}
            >
              <div className="safe-bottom">
                <div className="px-4 pb-5 pt-5">
                  <div className="max-h-[34dvh] overflow-y-auto" aria-live="polite">
                    <p className={`text-lg font-bold ${isRight ? "text-green-800" : "text-[#b3261e]"}`}>
                      {isRight ? `${CHEERS[idx % CHEERS.length]}${streak >= 3 ? ` ${streak}문제 연속이에요!` : ""}` : "아쉬워요"}
                    </p>
                    {!isRight && <p className="mt-0.5 font-bold">정답: {card.item.answer}</p>}
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-ink/80">{card.item.explanation}</p>
                    <ReportQuestion itemId={card.item.id} />
                  </div>
                  <button type="button" onClick={next} className="card mt-4 min-h-[56px] w-full bg-brand text-lg font-bold text-white">
                    {idx + 1 < cards.length ? "다음 문제" : "결과 보기"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {phase === "result" && (
        <section className="mt-2 md:mt-6">
          {(() => {
            const tier = resultTier(score);
            return (
              <div className="card overflow-hidden p-6 text-center">
                <Image
                  src={tier.img}
                  alt={tier.alt}
                  width={560}
                  height={560}
                  className="result-pop mx-auto h-40 w-40 rounded-2xl sm:h-48 sm:w-48"
                />
                <p className="font-display mt-3 text-2xl font-bold">{retry && wrongCount === 0 ? "틀린 문제를 모두 풀었어요! 🏆" : tier.title}</p>
                <p className="mt-1 text-sm font-bold text-ink/60">
                  {retry && "다시 푼 "}{cards.length}문항 중 {correctCount}문항 맞혔어요
                </p>
                {!retry && <p className="font-display mt-1 text-5xl font-bold text-brand">{score}점</p>}
                {bestStreak >= 3 && (
                  <p className="mt-2 inline-block rounded-full bg-sun/50 px-3 py-1 text-xs font-bold">🔥 최고 {bestStreak}문제 연속 정답</p>
                )}
                <p className="mt-2 text-sm text-ink/60">
                  {retry ? "다시 푼 문제는 단원 점수에 넣지 않아요. '다른 문제로 다시 풀기'로 점수를 올려 보세요." : tier.msg}
                </p>
              </div>
            );
          })()}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={retryWrong}
                className="card flex-1 min-h-[52px] bg-coral px-4 font-bold text-white"
              >
                틀린 문제 다시 풀기 ({wrongCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="card flex-1 min-h-[52px] bg-brand px-4 font-bold text-white"
            >
              다른 문제로 다시 풀기
            </button>
            <Link href={backHref} className="card flex flex-1 min-h-[52px] items-center justify-center bg-white px-4 font-bold">
              다른 단원 고르기
            </Link>
          </div>
          {!retry && (
            <button type="button" onClick={shareCard} className="card mt-2 min-h-[52px] w-full bg-white px-4 font-bold">
              🖼️ 결과 카드 보내기
            </button>
          )}
          {shareMsg && <p role="status" className="mt-2 text-center text-sm font-bold">{shareMsg}</p>}
          <p className="mt-3 text-center">
            <Link href="/practice/records" className="text-sm font-bold text-brand underline underline-offset-4">
              📒 내 공부 기록 보기
            </Link>
          </p>

          <h2 className="font-display mt-8 text-xl font-bold">문항별 정답과 해설</h2>
          <ol className="mt-3 space-y-3">
            {cards.map((c, i) => {
              const ok = picked[c.item.id] === c.item.answer;
              return (
                <li
                  key={c.item.id}
                  className={`card p-4 ${ok ? "border-green-600" : "border-coral"}`}
                  style={{ borderLeftWidth: 4 }}
                >
                  <FigureStem small id={c.item.id} stem={c.item.stem} className="whitespace-pre-line text-sm font-bold leading-relaxed">
                    <span className="mr-1 text-brand">{i + 1}.</span>
                  </FigureStem>
                  <p className={`mt-2 text-sm font-bold ${ok ? "text-green-700" : "text-coral"}`}>
                    {ok ? "⭕ 맞았어요" : `❌ 내 답: ${picked[c.item.id] ?? "-"}`}
                    {!ok && <span className="ml-2 text-green-700">정답: {c.item.answer}</span>}
                  </p>
                  <p data-explanation className="mt-1 whitespace-pre-line text-sm text-ink/70">
                    {c.item.explanation}
                  </p>
                  <ReportQuestion itemId={c.item.id} />
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
