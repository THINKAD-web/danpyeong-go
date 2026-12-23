"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LEVEL_LABEL, type Level, type PracticeItem } from "@/lib/practice-types";
import { savePracticeRecord } from "../../../practice-records";

type LevelFilter = "ALL" | Level;
type Card = { item: PracticeItem; choices: string[] };
type Phase = "setup" | "solve" | "result";

const CHOICE_MARK = ["①", "②", "③", "④"];
const LEVEL_TONE: Record<Level, string> = { E: "bg-mint/40", M: "bg-sun/40", H: "bg-coral/20" };

// 결과 화면 일러스트 — 젠스파크 생성(2026-12-23). 점수대별로 다른 그림과 응원 문구를 보여 준다.
function resultTier(score: number) {
  if (score === 100) return { img: "/images/result/perfect.jpg", alt: "트로피와 축하 꽃가루 일러스트", title: "만점이에요! 🏆", msg: "모두 맞혔어요. 더 어려운 난이도나 다른 단원에 도전해 보세요." };
  if (score >= 70) return { img: "/images/result/good.jpg", alt: "엄지를 든 연필과 별 메달 일러스트", title: "아주 잘했어요! ⭐", msg: "조금만 더 하면 만점이에요. 틀린 문제의 해설을 읽고 다시 풀어 보세요." };
  return { img: "/images/result/retry.jpg", alt: "연필과 공책, 응원하는 일러스트", title: "좋은 연습이었어요! 🌱", msg: "틀린 문제는 실력이 자라는 자리예요. 해설을 읽고 틀린 문제만 다시 풀어 봐요." };
}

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

  function begin(next: Card[]) {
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
    begin(toCards(chosen));
  }

  function retryWrong() {
    const wrong = cards.filter((c) => picked[c.item.id] !== c.item.answer).map((c) => c.item);
    begin(toCards(shuffle(wrong)));
  }

  const card = cards[idx];
  const answered = card ? picked[card.item.id] : undefined;
  const correctCount = cards.filter((c) => picked[c.item.id] === c.item.answer).length;
  const score = cards.length ? Math.round((correctCount / cards.length) * 100) : 0;
  const wrongCount = cards.length - correctCount;

  function next() {
    if (idx + 1 < cards.length) {
      setIdx(idx + 1);
    } else {
      savePracticeRecord(unitKey, score, correctCount, cards.length);
      setPhase("result");
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-6 safe-bottom">
      <div ref={topRef} className="scroll-mt-4" />
      <nav className="mb-6 flex items-center justify-between gap-3">
        <Link href={backHref} className="text-sm font-bold text-ink/60 hover:text-brand">
          ← 단원 목록
        </Link>
        <Link href="/" className="font-display text-xl font-bold text-brandink">
          단평<span className="text-coral">GO</span>
        </Link>
      </nav>

      <header>
        <p className="text-sm font-bold text-brand">{label}</p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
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
            className="card w-full min-h-[52px] bg-brand px-5 py-3.5 text-base font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            문제 풀기 시작
          </button>
          <p className="text-xs text-ink/50">
            답을 고르면 바로 정답과 해설을 보여 줘요. 점수와 기록은 이 기기에만 남고, 선생님께 전송되지 않아요.
          </p>
        </section>
      )}

      {phase === "solve" && card && (
        <section className="mt-6" data-qcount={cards.length}>
          <div className="flex items-center justify-between text-sm font-bold text-ink/60">
            <span>
              {idx + 1} / {cards.length}
            </span>
            <span className="flex items-center gap-2">
              {streak >= 2 && (
                <span className="rounded-full bg-sun/50 px-2 py-0.5 text-xs text-ink" aria-live="polite">
                  🔥 {streak}연속 정답
                </span>
              )}
              맞힌 문제 {correctCount}개
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10" aria-hidden>
            <div className="h-full bg-brand transition-all" style={{ width: `${((idx + (answered ? 1 : 0)) / cards.length) * 100}%` }} />
          </div>

          <article className="card mt-4 p-5 sm:p-6">
            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold ${LEVEL_TONE[card.item.level]}`}>
              {LEVEL_LABEL[card.item.level]}
            </span>
            <p className="mt-2 whitespace-pre-line font-bold leading-relaxed">
              <span className="mr-1 font-display text-xl text-brand">{idx + 1}.</span>
              {card.item.stem}
            </p>
            <ul className="mt-4 space-y-2">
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
                      className={`w-full min-h-[48px] rounded-xl border-2 px-4 py-2.5 text-left text-sm font-bold transition ${tone}`}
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
                className={`mt-4 rounded-xl px-4 py-3 text-sm ${answered === card.item.answer ? "bg-mint/30" : "bg-coral/10"}`}
              >
                <p className="font-bold">
                  {answered === card.item.answer
                    ? `⭕ ${CHEERS[idx % CHEERS.length]}${streak >= 3 ? ` ${streak}문제 연속이에요!` : ""}`
                    : `❌ 아쉬워요. 정답은 「${card.item.answer}」예요.`}
                </p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-ink/80">{card.item.explanation}</p>
              </div>
            )}
          </article>

          {answered && (
            <button
              type="button"
              onClick={next}
              className="card mt-4 w-full min-h-[52px] bg-brand font-bold text-white transition hover:-translate-y-0.5"
            >
              {idx + 1 < cards.length ? "다음 문제 →" : "결과 보기"}
            </button>
          )}
        </section>
      )}

      {phase === "result" && (
        <section className="mt-6">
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
                <p className="font-display mt-3 text-2xl font-bold">{tier.title}</p>
                <p className="mt-1 text-sm font-bold text-ink/60">
                  {cards.length}문항 중 {correctCount}문항 맞혔어요
                </p>
                <p className="font-display mt-1 text-5xl font-bold text-brand">{score}점</p>
                {bestStreak >= 3 && (
                  <p className="mt-2 inline-block rounded-full bg-sun/50 px-3 py-1 text-xs font-bold">🔥 최고 {bestStreak}문제 연속 정답</p>
                )}
                <p className="mt-2 text-sm text-ink/60">{tier.msg}</p>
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
                  <p className="whitespace-pre-line text-sm font-bold leading-relaxed">
                    <span className="mr-1 text-brand">{i + 1}.</span>
                    {c.item.stem}
                  </p>
                  <p className={`mt-2 text-sm font-bold ${ok ? "text-green-700" : "text-coral"}`}>
                    {ok ? "⭕ 맞았어요" : `❌ 내 답: ${picked[c.item.id] ?? "-"}`}
                    {!ok && <span className="ml-2 text-green-700">정답: {c.item.answer}</span>}
                  </p>
                  <p data-explanation className="mt-1 whitespace-pre-line text-sm text-ink/70">
                    {c.item.explanation}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
