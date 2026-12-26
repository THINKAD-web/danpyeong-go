"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { savePracticeWrong } from "@/app/practice/practice-records";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { FigureStem } from "@/components/QuestionFigure";
import { ReportQuestion } from "@/components/ReportQuestion";
import type { DailyItem } from "@/lib/daily";
import { dailyId, readDaily, saveDailyDone, saveDailyGrade, type DailyData } from "@/lib/daily-records";
import { kstDay } from "@/lib/kst";
import { streakDays } from "@/lib/practice-stamps";
import { drawPracticeResultCard } from "@/lib/result-card";
import { resultTier } from "@/lib/result-tier";
import { shareImage } from "@/lib/share-image";

const MARK = ["①", "②", "③", "④"];
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const primary = "card min-h-[56px] w-full bg-brand px-5 text-lg font-bold text-white";
const plain = "card flex min-h-[52px] w-full items-center justify-center bg-white px-5 font-bold";

const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);
const korean = (day: string) => `${Number(day.slice(5, 7))}월 ${Number(day.slice(8))}일`;

/** 이번 달 도장. 달 초에는 지난달 마지막 며칠도 이어서 보여 준다. 못 푼 날(지난 7일)은 눌러서 푼다. */
function Calendar({ day, grade, days, open, onPick }: { day: string; grade: number; days: DailyData["days"]; open: string[]; onPick: (day: string) => void }) {
  const month = day.slice(0, 7);
  const first = [`${month}-01`, ...open].sort()[0];
  const last = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).toISOString().slice(0, 10);
  const list: string[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) list.push(d);
  return (
    <section className="card mt-6 p-4 sm:p-5" aria-labelledby="cal">
      <h2 id="cal" className="font-bold">{Number(month.slice(5))}월 도장</h2>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-ink/70" aria-hidden>{WEEK.map((w) => <span key={w}>{w}</span>)}</div>
      <ol className="mt-1 grid grid-cols-7 gap-1">
        {list.map((d, i) => {
          const r = days[dailyId(grade, d)];
          const label = d.startsWith(month) ? Number(d.slice(8)) : `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
          const cell = `mx-auto flex h-10 w-10 items-center justify-center rounded-full ${d.startsWith(month) ? "text-sm" : "text-xs"}`;
          return (
            <li key={d} style={i === 0 ? { gridColumnStart: new Date(d).getUTCDay() + 1 } : undefined}>
              {!r && open.includes(d) ? (
                <button type="button" onClick={() => onPick(d)} aria-label={`${korean(d)} 문제 풀기`} className={`app-press ${cell} border-2 border-dashed border-brand font-bold text-brand`}>{label}</button>
              ) : (
                <span role="img" aria-label={`${korean(d)} ${r ? `${r.n}문제 중 ${r.c}개 맞힘` : "기록 없음"}`} className={`${cell} ${d === day ? "font-bold text-brand ring-2 ring-brand" : d > day ? "text-ink/40" : "text-ink/70"}`}>
                  {r ? <Emoji3D e={r.c === r.n ? "🏆" : "⭐"} className="h-8 w-8" /> : label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {open.length > 0 && <p className="mt-3 text-sm text-ink/70">점선으로 된 날짜를 누르면 그날 못 푼 문제를 풀 수 있어요.</p>}
    </section>
  );
}

export default function DailyPlayer({ day, sets }: { day: string; sets: Record<string, Record<number, DailyItem[]>> }) {
  const router = useRouter();
  const [data, setData] = useState<DailyData | null>(null);
  const [phase, setPhase] = useState<"home" | "solve" | "result">("home");
  const [playDay, setPlayDay] = useState(day); // 지금 푸는 문제의 날짜
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [shareMsg, setShareMsg] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => setData(readDaily()), []);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0); // 최신 크롬은 Promise 를 돌려주므로 effect 의 반환값이 되지 않게 중괄호로 감싼다
  }, [idx, phase]);
  // 켜 둔 채 자정이 지나면 새 문제를 받아 온다 (풀던 중이면 끝난 뒤에)
  useEffect(() => {
    const refresh = () => phase === "home" && !document.hidden && kstDay() !== day && router.refresh();
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [phase, day, router]);

  const grade = data?.grade && sets[day][data.grade] ? data.grade : null;
  const items = (grade && sets[playDay]?.[grade]) || [];
  const doneOn = (d: string) => (grade ? data?.days[dailyId(grade, d)] : undefined);
  const done = doneOn(day);
  const open = Object.keys(sets).filter((d) => d < day && !doneOn(d)); // 아직 풀 수 있는 지난 날
  const streak = grade ? streakDays(Object.entries(data?.days ?? {}).filter(([k]) => k.startsWith(`${grade}:`)).map(([, d]) => d.at)) : 0;
  const q = items[idx];
  const answered = picked[idx];
  const right = items.filter((x, i) => picked[i] === x.answer).length;

  function start(d: string) {
    setPlayDay(d);
    setPicked([]);
    setIdx(0);
    setShareMsg("");
    setPhase("solve");
  }

  function next() {
    if (idx + 1 < items.length) return setIdx(idx + 1);
    setData(saveDailyDone(grade!, playDay, right, items.length));
    items.forEach((x, i) => savePracticeWrong(x.unitKey, picked[i] === x.answer ? [x.id] : [], picked[i] === x.answer ? [] : [x.id]));
    setPhase("result");
  }

  // 학년을 고르면 오늘 문제가 바로 나온다 (이미 푼 학년이면 기록을 보여 준다)
  function pickGrade(g: number) {
    setShareMsg("");
    const next = saveDailyGrade(g);
    setData(next);
    if (!next.days[dailyId(g, day)]) start(day);
  }

  async function share(d: string) {
    const done = doneOn(d);
    if (!done) return;
    const score = Math.round((done.c / done.n) * 100);
    try {
      const file = await drawPracticeResultCard({ label: streak >= 2 ? `${grade}학년 · ${streak}일째 이어서 공부` : `${grade}학년`, title: "오늘의 5문제", score, correct: done.c, count: done.n, image: resultTier(score).img, link: "danpyeonggo.kr/daily" });
      const how = await shareImage(file, `오늘의 5문제 ${done.n}개 중 ${done.c}개 정답! danpyeonggo.kr/daily`);
      setShareMsg(how === "saved" ? "결과 카드를 저장했어요. 카톡에 사진을 첨부해 보내세요." : "");
    } catch {
      setShareMsg("카드를 만들지 못했어요. 화면을 캡처해 주세요.");
    }
  }
  const shareRow = (d: string) => (
    <>
      <button type="button" onClick={() => share(d)} className={plain}>🖼️ 결과 카드 보내기</button>
      {shareMsg && <p role="status" className="text-center text-sm font-bold">{shareMsg}</p>}
    </>
  );

  if (phase === "solve" && q)
    return (
      <div ref={scroller} className="fixed inset-0 z-50 overflow-y-auto bg-app">
        <div className="mx-auto max-w-2xl px-4 pb-10">
          <div className="safe-top sticky top-0 z-10 -mx-4 bg-app px-4">
            <div className="flex h-14 items-center gap-2">
              <button type="button" aria-label="그만 풀기" onClick={() => setPhase("home")} className="app-press -ml-3 flex h-11 w-11 shrink-0 items-center justify-center"><AppIcon name="close" /></button>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-ink/10" aria-hidden><div className="h-full rounded-full bg-brand transition-all duration-300" style={{ width: `${((idx + (answered ? 1 : 0)) / items.length) * 100}%` }} /></div>
              <span className="ml-1 shrink-0 text-sm font-bold tabular-nums text-ink/70">{idx + 1} / {items.length}</span>
            </div>
          </div>
          <p className="mt-2 text-sm font-bold text-brand">{playDay < day && `${korean(playDay)} 문제 · `}{q.label}</p>
          <FigureStem as="h1" id={q.id} stem={q.stem} className="mt-2 whitespace-pre-line text-xl font-bold leading-relaxed" />
          <ul className="mt-6 space-y-3">
            {q.choices.map((c, i) => {
              const tone = !answered ? "border-ink/20 bg-white hover:border-brand" : c === q.answer ? "border-green-600 bg-green-50 text-green-800" : c === answered ? "border-coral bg-coral/10 text-[#b3261e]" : "border-ink/10 bg-white text-ink/50";
              return (
                <li key={c}>
                  <button type="button" data-choice disabled={!!answered} onClick={() => setPicked([...picked, c])} className={`min-h-[60px] w-full rounded-2xl border-2 px-4 py-2.5 text-left font-bold transition active:scale-[0.98] ${tone}`}>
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
              <button type="button" onClick={next} className={`${primary} mt-4`}>{idx + 1 < items.length ? "다음 문제" : "결과 보기"}</button>
            </div>
          )}
        </div>
      </div>
    );

  if (phase === "result") {
    const tier = resultTier(Math.round((right / items.length) * 100));
    return (
      <div className="space-y-3">
        <section className="card p-6 text-center">
          <Image src={tier.img} alt={tier.alt} width={560} height={560} className="result-pop mx-auto h-40 w-40 rounded-2xl" />
          <h1 className="font-display mt-3 text-2xl font-bold">{right === items.length ? "다섯 문제 모두 맞혔어요! 🏆" : playDay < day ? `${korean(playDay)} 문제 끝! ⭐` : "오늘 공부 끝! ⭐"}</h1>
          <p className="mt-1 font-bold text-ink/70">{items.length}문제 중 {right}개 맞혔어요</p>
          {streak >= 2 && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sun/30 py-1.5 pl-2 pr-4 text-sm font-bold"><Emoji3D e="🔥" className="h-7 w-7" />{streak}일째 이어서 공부했어요</p>}
          <p className="mt-3 text-sm text-ink/70">{playDay < day ? `${korean(playDay)} 도장을 채웠어요.` : "내일 새로운 5문제가 나와요."}</p>
        </section>
        {done ? <Link href="/practice" className={`${primary} flex items-center justify-center`}>단원별 문제 더 풀기</Link> : <button type="button" onClick={() => start(day)} className={primary}>오늘의 5문제 풀기</button>}
        {shareRow(playDay)}
        <button type="button" onClick={() => setPhase("home")} className={plain}>도장 보러 가기</button>
      </div>
    );
  }

  const yesterday = addDays(day, -1);
  return (
    <>
      <header className="flex items-center gap-4">
        <Emoji3D eager e="📅" className="h-20 w-20 drop-shadow-lg" />
        <div><p className="text-sm font-bold text-brand">{korean(day)}</p><h1 className="font-display text-3xl font-bold sm:text-4xl">오늘의 5문제</h1><p className="mt-1 text-ink/70">하루 5분, 매일 새로운 문제예요.</p></div>
      </header>
      {data && (
        <>
          <fieldset className="mt-6">
            <legend className="font-bold">{grade ? "학년" : "몇 학년 문제를 풀까요?"}</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {Object.keys(sets[day]).map(Number).map((g) => (
                <button key={g} type="button" aria-pressed={g === grade} onClick={() => pickGrade(g)} className={`min-h-[52px] rounded-2xl border-2 font-bold ${g === grade ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`}>{g}학년</button>
              ))}
            </div>
            {!grade && <p className="mt-3 text-sm text-ink/70">학년을 누르면 첫 문제가 바로 나와요.</p>}
          </fieldset>
          {grade && (
            <>
              <div className="mt-5 space-y-3">
                {done ? (
                  <>
                    <p className="flex items-center gap-3 rounded-2xl bg-sun/25 p-4 font-bold"><Emoji3D e={done.c === done.n ? "🏆" : "⭐"} className="h-12 w-12" /><span>오늘은 다 풀었어요!<span className="block text-sm text-ink/70">{done.n}문제 중 {done.c}개 맞힘{streak >= 2 ? ` · ${streak}일째 이어서 공부` : ""}</span></span></p>
                    <Link href="/practice" className={`${primary} flex items-center justify-center`}>단원별 문제 더 풀기</Link>
                    {shareRow(day)}
                    <button type="button" onClick={() => start(day)} className="min-h-[44px] w-full text-sm font-bold text-brand underline underline-offset-4">오늘 문제 다시 보기</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => start(day)} className={primary}>오늘의 5문제 시작</button>
                    {streak >= 1 && <p className="flex items-center justify-center gap-1.5 text-sm font-bold"><Emoji3D e="🔥" className="h-7 w-7" />{streak}일 이어서 공부 중! 오늘도 이어 가요.</p>}
                  </>
                )}
                {open.includes(yesterday) && <button type="button" onClick={() => start(yesterday)} className={plain}>어제 못 푼 문제 풀기</button>}
              </div>
              <Calendar day={day} grade={grade} days={data.days} open={open} onPick={start} />
            </>
          )}
          <p className="mt-4 text-center text-sm text-ink/70">가입하지 않아도 돼요. 기록은 이 기기에만 남아요.</p>
        </>
      )}
    </>
  );
}
