"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { buildRun, formatTime, STAR_TITLES, starsFor, type RunRoom } from "@/lib/escape/engine";
import { readProgress, saveEscapeRecord, writeProgress, type EscapeProgress } from "@/lib/escape/records";
import type { EscapeGame, EscapePools } from "@/lib/escape/types";
import { drawCertificate } from "./certificate";
import { DoorsRoom, Keypad, LockRoom, MatchRoom, OrderRoom, WordRoom } from "./rooms";

type Phase = "intro" | "enter" | "play" | "cleared" | "final" | "escaped";

function RoomView(p: { data: RunRoom; onHelp: () => void; onDone: () => void }) {
  const { data, ...rest } = p;
  switch (data.kind) {
    case "lock": return <LockRoom data={data} {...rest} />;
    case "word": return <WordRoom data={data} {...rest} />;
    case "doors": return <DoorsRoom data={data} {...rest} />;
    case "order": return <OrderRoom data={data} {...rest} />;
    case "match": return <MatchRoom data={data} {...rest} />;
  }
}

function Say({ game, children }: { game: EscapeGame; children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <span aria-hidden className="escape-bob text-5xl">{game.guide.emoji}</span>
      <div className="min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-white p-4 text-ink shadow-xl">
        <p className="text-xs font-bold text-ink/60">{game.guide.name}</p>
        <p className="mt-0.5 font-bold leading-relaxed">{children}</p>
      </div>
    </div>
  );
}

export default function EscapePlayer({ game, pools }: { game: EscapeGame; pools: EscapePools }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [seed, setSeed] = useState(0);
  const [room, setRoom] = useState(0);
  const [helps, setHelps] = useState(0);
  const [sec, setSec] = useState(0);
  const [saved, setSaved] = useState<EscapeProgress | null>(null);
  const [shareMsg, setShareMsg] = useState("");
  const secRef = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const run = useMemo(() => (seed ? buildRun(game, pools, seed) : null), [game, pools, seed]);

  useEffect(() => setSaved(readProgress(game.id)), [game.id]);

  const ticking = phase !== "intro" && phase !== "escaped";
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => {
      if (document.hidden) return; // 다른 앱을 보는 동안은 시간을 세지 않는다
      secRef.current += 1;
      setSec(secRef.current);
    }, 1000);
    return () => clearInterval(id);
  }, [ticking]);

  useEffect(() => {
    if (ticking && seed) writeProgress(game.id, { seed, room, helps, sec: secRef.current });
  }, [ticking, game.id, seed, room, helps]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [phase, room]);

  const help = useCallback(() => setHelps((h) => h + 1), []);

  function start(p: EscapeProgress | null) {
    secRef.current = p?.sec ?? 0;
    setSec(secRef.current);
    setHelps(p?.helps ?? 0);
    setRoom(p?.room ?? 0);
    setSeed(p?.seed ?? 1 + Math.floor(Math.random() * 2_000_000_000));
    setShareMsg("");
    setPhase(p?.room === 4 ? "final" : "enter");
  }
  function clearRoom() {
    // 단서를 얻은 순간 저장되도록 방 번호를 먼저 올린다
    setRoom((r) => r + 1);
    setPhase("cleared");
  }
  function escape() {
    writeProgress(game.id, null);
    setSaved(null);
    saveEscapeRecord(game.id, starsFor(helps), secRef.current);
    setPhase("escaped");
  }
  async function share() {
    try {
      const file = await drawCertificate(game, starsFor(helps), sec);
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${game.title} 탈출 성공! danpyeonggo.kr/escape` });
        return;
      }
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setShareMsg("인증서 그림을 저장했어요.");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setShareMsg("인증서를 만들지 못했어요. 화면을 캡처해 주세요.");
    }
  }

  const primary = "app-press min-h-[56px] w-full rounded-2xl bg-sun px-5 py-3 text-lg font-bold text-ink shadow-xl";
  const ghost = "app-press flex min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-white/50 px-5 py-3 font-bold text-white";
  const clues = run && (
    <ul aria-label="모은 단서" className="flex justify-center gap-2">
      {run.rooms.map((r, i) => (
        <li key={i} className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl ${i < room ? "bg-sun text-ink" : "bg-white/15 text-white/70"}`}>
          <span className="text-lg leading-none">{i < room ? r.room.emoji : "🔒"}</span>
          <b className="tabular-nums leading-tight">{i < room ? r.clue : "?"}</b>
        </li>
      ))}
    </ul>
  );
  const scene = phase === "final" || phase === "intro" || phase === "escaped" ? null : run?.rooms[phase === "cleared" ? room - 1 : room]?.room;
  const stars = starsFor(helps);

  return (
    <main className="min-h-[100dvh] text-white" style={{ background: `linear-gradient(${game.colors[0]}, ${game.colors[1]})` }}>
      <div ref={topRef} className="mx-auto max-w-xl px-4 pb-10 safe-top safe-bottom">
        <div className="flex h-14 items-center gap-2">
          <Link href="/escape" aria-label="방탈출 목록으로 나가기" className="app-press -ml-2 flex h-11 w-11 items-center justify-center rounded-full"><AppIcon name="close" /></Link>
          <p className="min-w-0 flex-1 truncate font-bold">{game.title}</p>
          {ticking && (
            <p className="text-sm font-bold tabular-nums">
              <span className="sr-only">걸린 시간</span>⏱ {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")} <span className="ml-2">💡 {helps}</span>
            </p>
          )}
        </div>

        {phase === "intro" && (
          <div className="space-y-5 pt-4 text-center">
            <p aria-hidden className="escape-bob text-8xl">{game.emoji}</p>
            <div>
              <p className="font-bold text-sun">{game.grade}학년 방탈출</p>
              <h1 className="font-display mt-1 text-4xl font-bold">{game.title}</h1>
              <p className="mt-1 text-lg font-bold">{game.tagline}</p>
            </div>
            <p className="rounded-2xl bg-white/10 p-4 text-left leading-relaxed">{game.intro}</p>
            <ul className="grid grid-cols-3 gap-2 text-sm font-bold">
              <li className="rounded-xl bg-white/10 p-3">🚪<br />방 4개 + 마지막 문</li>
              <li className="rounded-xl bg-white/10 p-3">⏱<br />10~15분, 시간 제한 없음</li>
              <li className="rounded-xl bg-white/10 p-3">⭐<br />힌트를 아끼면 별 3개</li>
            </ul>
            <div className="space-y-3">
              {saved && <button type="button" onClick={() => start(saved)} className={primary}>이어서 하기 ({saved.room === 4 ? "마지막 문" : `${saved.room + 1}번 방`})</button>}
              <button type="button" onClick={() => start(null)} className={saved ? ghost : primary}>{saved ? "처음부터 새로 하기" : "탈출 시작!"}</button>
            </div>
          </div>
        )}

        {run && ticking && <div className="mb-4 mt-1">{clues}</div>}

        {scene && (
          <div className={`escape-scene mb-3 rounded-3xl bg-white/10 px-4 text-center ${phase === "play" ? "py-2" : "py-5"}`}>
            <p aria-hidden className={`flex items-end justify-center gap-6 ${phase === "play" ? "text-2xl" : "text-4xl"}`}>
              {scene.props.map((e, i) => <span key={i} className={i === 1 ? (phase === "play" ? "text-4xl" : "text-6xl") : "opacity-80"}>{e}</span>)}
            </p>
            <h2 className={`font-display font-bold ${phase === "play" ? "text-xl" : "mt-3 text-3xl"}`}>{(phase === "cleared" ? room - 1 : room) + 1}번 방. {scene.title}</h2>
          </div>
        )}

        {phase === "enter" && scene && (
          <div className="space-y-4">
            <Say game={game}>{scene.intro}</Say>
            <button type="button" onClick={() => setPhase("play")} className={primary}>방 조사하기</button>
          </div>
        )}

        {phase === "play" && run && <RoomView key={`${seed}-${room}`} data={run.rooms[room]} onHelp={help} onDone={clearRoom} />}

        {phase === "cleared" && run && scene && (
          <div className="space-y-4" role="status">
            <Say game={game}>{scene.done}</Say>
            <div className="escape-pop rounded-3xl bg-sun p-5 text-center text-ink">
              <p className="font-bold">단서 획득!</p>
              <p className="mt-1 text-5xl font-bold tabular-nums">{scene.emoji} {run.rooms[room - 1].clue}</p>
            </div>
            <button type="button" onClick={() => setPhase(room === 4 ? "final" : "enter")} className={primary}>{room === 4 ? "마지막 문으로!" : "다음 방으로"}</button>
          </div>
        )}

        {phase === "final" && run && (
          <div className="space-y-4">
            <h2 className="text-center font-display text-3xl font-bold">🚪 마지막 문</h2>
            <Say game={game}>{game.final.text}</Say>
            <Keypad code={run.finalCode} onHelp={help} onDone={escape}>
              <p className="text-center text-sm font-bold text-ink/70">문에 그려진 그림</p>
              <p className="mt-2 text-center text-3xl tracking-[0.35em]">{run.finalOrder.map((i) => run.rooms[i].room.emoji).join("")}</p>
              <FinalHint text={`첫 번째로 누를 숫자는 ${run.finalCode[0]}`} onHelp={help} />
            </Keypad>
          </div>
        )}

        {phase === "escaped" && (
          <div className="space-y-5 pt-4 text-center">
            <p aria-hidden className="escape-pop text-8xl">🎉</p>
            <h1 className="font-display text-5xl font-bold">탈출 성공!</h1>
            <p className="text-5xl" aria-label={`별 ${stars}개`}>{"⭐".repeat(stars)}<span className="opacity-30">{"⭐".repeat(3 - stars)}</span></p>
            <p className="text-2xl font-bold text-sun">{STAR_TITLES[stars]}</p>
            <p className="font-bold">걸린 시간 {formatTime(sec)} · 힌트와 오답 {helps}번</p>
            <div className="text-left"><Say game={game}>{game.ending}</Say></div>
            <div className="space-y-3">
              <button type="button" onClick={share} className={primary}>탈출 인증서 자랑하기</button>
              {shareMsg && <p role="status" className="text-sm font-bold">{shareMsg}</p>}
              <button type="button" onClick={() => start(null)} className={ghost}>새 문제로 다시 도전</button>
              <Link href="/escape" className={ghost}>다른 방탈출 보기</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function FinalHint({ text, onHelp }: { text: string; onHelp: () => void }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <p className="mt-3 rounded-xl bg-sun/20 p-3 text-center text-sm font-bold">💡 {text}</p>
  ) : (
    <button type="button" onClick={() => { setOpen(true); onHelp(); }} className="app-press mx-auto mt-3 flex min-h-[44px] items-center rounded-full bg-sun/25 px-5 text-sm font-bold">💡 힌트 보기</button>
  );
}
