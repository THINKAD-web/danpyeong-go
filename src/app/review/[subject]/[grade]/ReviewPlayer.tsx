"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { savePracticeWrong } from "@/app/practice/practice-records";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { FigureStem } from "@/components/QuestionFigure";
import { SolveScreen } from "@/components/SolveScreen";
import { drawPracticeResultCard } from "@/lib/result-card";
import { resultTier } from "@/lib/result-tier";
import type { ReviewItem } from "@/lib/review";
import { readReview, resumable, reviewId, saveReviewDone, saveReviewPicks, type ReviewData } from "@/lib/review-records";
import { shareImage } from "@/lib/share-image";

const primary = "card flex min-h-[56px] w-full items-center justify-center bg-brand px-5 text-lg font-bold text-white";
const plain = "card flex min-h-[52px] w-full items-center justify-center bg-white px-5 font-bold";

/** 단원별로 맞힌 개수. 많이 틀린 단원부터 */
function byUnit(items: ReviewItem[], picked: string[]) {
  const units = new Map<string, { key: string; label: string; wrong: number }>();
  items.forEach((q, i) => {
    const u = units.get(q.unitKey) ?? { key: q.unitKey, label: q.label, wrong: 0 };
    if (picked[i] !== q.answer) u.wrong++;
    units.set(q.unitKey, u);
  });
  return [...units.values()].sort((a, b) => b.wrong - a.wrong || a.key.localeCompare(b.key));
}

export default function ReviewPlayer({ setKey, grade, subject, rounds }: { setKey: string; grade: number; subject: string; rounds: ReviewItem[][] }) {
  const [data, setData] = useState<ReviewData | null>(null);
  const [phase, setPhase] = useState<"home" | "solve" | "result">("home");
  const [round, setRound] = useState(1);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [shareMsg, setShareMsg] = useState("");

  useEffect(() => setData(readReview()), []);
  useEffect(() => {
    if (phase === "result") window.scrollTo(0, 0);
  }, [phase]);

  const title = `${grade}학년 ${subject} 총정리`;
  const items = rounds[round - 1];
  const id = reviewId(setKey, round);
  const right = items.filter((q, i) => picked[i] === q.answer).length;
  const score = Math.round((right / items.length) * 100);

  function start(r: number) {
    const saved = resumable(rounds[r - 1], data?.picks[reviewId(setKey, r)]);
    setRound(r);
    setPicked(saved);
    setIdx(saved.length);
    setShareMsg("");
    setPhase("solve");
  }

  function pick(choice: string) {
    const next = [...picked, choice];
    setPicked(next);
    if (next.length < items.length) setData(saveReviewPicks(id, next)); // 마지막 문제는 결과를 저장할 때 함께 정리한다
  }

  function next() {
    if (idx + 1 < items.length) return setIdx(idx + 1);
    setData(saveReviewDone(id, right, items.length));
    items.forEach((q, i) => savePracticeWrong(q.unitKey, picked[i] === q.answer ? [q.id] : [], picked[i] === q.answer ? [] : [q.id]));
    setPhase("result");
  }

  async function share() {
    try {
      const file = await drawPracticeResultCard({ label: "지난 학년 총정리", title: `${title} ${round}회`, score, correct: right, count: items.length, image: resultTier(score).img, link: "danpyeonggo.kr/review" });
      const how = await shareImage(file, `${title} ${round}회 ${score}점! danpyeonggo.kr/review`);
      setShareMsg(how === "saved" ? "결과 카드를 저장했어요. 카톡에 사진을 첨부해 보내세요." : "");
    } catch {
      setShareMsg("카드를 만들지 못했어요. 화면을 캡처해 주세요.");
    }
  }

  // 단원 이름에 답이 들어 있을 때가 있어(예: 나이 묻기 How old are you?) 푸는 동안에는 단원을 보여 주지 않는다
  if (phase === "solve") return <SolveScreen items={items} idx={idx} answered={picked[idx]} label={`${title} ${round}회`} onClose={() => setPhase("home")} onPick={pick} onNext={next} />;

  const bar = (
    <div className="safe-top sticky top-0 z-20 -mx-4 bg-app px-4 md:static md:bg-transparent">
      <div className="flex h-14 items-center gap-1">
        {phase === "result" ? (
          <button type="button" onClick={() => setPhase("home")} aria-label="회차 고르기로" className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center"><AppIcon name="back" /></button>
        ) : (
          <Link href="/review" aria-label="지난 학년 총정리로" className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center"><AppIcon name="back" /></Link>
        )}
        <p className="truncate text-lg font-bold">{phase === "result" ? `${title} ${round}회 결과` : "지난 학년 총정리"}</p>
      </div>
    </div>
  );

  if (phase === "result") {
    const tier = resultTier(score);
    const units = byUnit(items, picked);
    const weak = units.filter((u) => u.wrong > 0);
    const strong = units.length - weak.length;
    return (
      <>
        {bar}
        <section className="card mt-2 p-6 text-center">
          <Image src={tier.img} alt={tier.alt} width={560} height={560} className="result-pop mx-auto h-36 w-36 rounded-2xl" />
          <h1 className="font-display mt-3 text-2xl font-bold">{weak.length ? tier.title : "모든 단원을 다 맞혔어요! 🏆"}</h1>
          <p className="font-display mt-1 text-5xl font-bold text-brand">{score}점</p>
          <p className="mt-2 font-bold text-ink/70">{items.length}문제 중 {right}개 맞혔어요</p>
        </section>

        {weak.length > 0 && (
          <section className="mt-6" aria-labelledby="weak">
            <h2 id="weak" className="text-lg font-bold">다시 보면 좋은 단원 {weak.length}개</h2>
            <p className="mt-1 text-sm text-ink/70">
              {strong > 0 && <>나머지 {strong}개 단원은 모두 맞혔어요.<br /></>}누르면 그 단원 문제를 더 풀 수 있어요.
            </p>
            <ul className="mt-3 divide-y divide-ink/10 overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
              {weak.map((u) => (
                <li key={u.key}>
                  <Link href={`/practice/${u.key}`} className="flex min-h-[60px] items-center gap-3 px-4 py-3 active:bg-brand/5">
                    <span className="min-w-0 flex-1 font-bold leading-snug">{u.label}</span>
                    <span className="shrink-0 text-sm text-ink/70">{u.wrong}개 틀림</span>
                    <AppIcon name="next" className="h-4 w-4 shrink-0 text-ink/40" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-6 space-y-3">
          {round < rounds.length && <button type="button" onClick={() => start(round + 1)} className={primary}>{round + 1}회 풀기</button>}
          <button type="button" onClick={share} className={plain}>🖼️ 결과 카드 보내기</button>
          {shareMsg && <p role="status" className="text-center text-sm font-bold">{shareMsg}</p>}
          <button type="button" onClick={() => setPhase("home")} className={plain}>회차 고르기</button>
        </div>

        {weak.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold">틀린 문제 다시 보기</h2>
            <ol className="mt-3 space-y-3">
              {items.map((q, i) => picked[i] !== q.answer && (
                <li key={q.id} className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
                  <p className="text-sm font-bold text-brand">{i + 1}번 · {q.label}</p>
                  <FigureStem small id={q.id} stem={q.stem} className="mt-1 whitespace-pre-line font-bold leading-relaxed" />
                  <p className="mt-2 text-sm font-bold"><span className="text-[#b3261e]">내 답: {picked[i]}</span><br /><span className="text-green-800">정답: {q.answer}</span></p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink/80">{q.explanation}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      {bar}
      <header className="flex items-center gap-4 pt-2">
        <Emoji3D eager e="🎒" className="h-16 w-16 drop-shadow-lg" />
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-1 text-ink/70">한 회에 1·2학기 모든 단원이 나와요.</p>
        </div>
      </header>
      <ol className="mt-6 space-y-3">
        {rounds.map((set, i) => {
          const r = i + 1;
          const done = data?.done[reviewId(setKey, r)];
          const at = resumable(set, data?.picks[reviewId(setKey, r)]).length;
          return (
            <li key={r}>
              <button type="button" disabled={!data} onClick={() => start(r)} className="app-press flex min-h-[76px] w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
                {done ? <Emoji3D e={done.best === done.n ? "🏆" : "⭐"} className="h-11 w-11" /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-lg font-bold text-brand">{r}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold">{r}회</span>
                  <span className="block text-sm text-ink/70">{done ? `최고 ${done.n}문제 중 ${done.best}개` : `${set.length}문제`}</span>
                </span>
                <span className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-sm font-bold text-brand">{at ? `${at + 1}번부터 이어서` : done ? "다시 풀기" : "풀기"}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 text-sm font-bold text-brand">
        <span className="flex items-center gap-2 text-ink"><AppIcon name="print" className="h-5 w-5" /> 종이로 인쇄하기</span>
        {rounds.map((_, i) => <Link key={i} href={`/print/${setKey}/review-${i + 1}`} prefetch={false} className="flex min-h-[44px] items-center underline underline-offset-4">{i + 1}회</Link>)}
      </p>
      <p className="mt-4 text-center text-sm text-ink/70">풀다가 나가도 이어서 풀 수 있어요.<br />기록은 이 기기에만 남아요.</p>
    </>
  );
}
