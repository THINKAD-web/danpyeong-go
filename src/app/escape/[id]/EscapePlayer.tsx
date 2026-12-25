"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { buildRun, formatTime, STAR_TITLES, starsFor, type RunRoom } from "@/lib/escape/engine";
import { countEscape, readProgress, saveEscapeRecord, writeProgress, type EscapeProgress } from "@/lib/escape/records";
import { playSound, setSound, soundOn } from "@/lib/escape/sound";
import type { EscapeGame, EscapePools, MissedQuestion } from "@/lib/escape/types";
import Backdrop from "../Backdrop";
import { drawCertificate } from "./certificate";
import EventTicket from "./EventTicket";
import { DoorsRoom, Keypad, LockRoom, MatchRoom, OrderRoom, WordRoom } from "./rooms";

type Phase = "intro" | "enter" | "play" | "cleared" | "final" | "escaped";

function RoomView(p: { data: RunRoom; onHelp: () => void; onMiss: (m: MissedQuestion) => void; onDone: () => void }) {
  const { data, onMiss, ...rest } = p;
  switch (data.kind) {
    case "lock": return <LockRoom data={data} onMiss={onMiss} {...rest} />;
    case "word": return <WordRoom data={data} onMiss={onMiss} {...rest} />;
    case "doors": return <DoorsRoom data={data} onMiss={onMiss} {...rest} />;
    case "order": return <OrderRoom data={data} {...rest} />;
    case "match": return <MatchRoom data={data} {...rest} />;
  }
}

function Say({ game, children }: { game: EscapeGame; children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <span className="escape-bob shrink-0"><Emoji3D eager e={game.guide.emoji} className="h-20 w-20 drop-shadow-lg" /></span>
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
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [sound, setSoundState] = useState(true);
  const secRef = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const run = useMemo(() => (seed ? buildRun(game, pools, seed) : null), [game, pools, seed]);

  useEffect(() => setSaved(readProgress(game.id)), [game.id]);
  useEffect(() => setSoundState(soundOn()), []);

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
    if (ticking && seed) writeProgress(game.id, { seed, room, helps, missed, sec: secRef.current });
  }, [ticking, game.id, seed, room, helps, missed]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [phase, room]);

  const help = useCallback(() => setHelps((h) => h + 1), []);
  // 방을 다시 시작해 같은 문제를 또 틀려도 한 번만 남긴다
  const miss = useCallback((m: MissedQuestion) => setMissed((list) => (list.some((x) => x.stem === m.stem) ? list : [...list, m])), []);

  function start(p: EscapeProgress | null) {
    secRef.current = p?.sec ?? 0;
    setSec(secRef.current);
    setHelps(p?.helps ?? 0);
    setMissed(p?.missed ?? []);
    playSound("door");
    setRoom(p?.room ?? 0);
    setSeed(p?.seed ?? 1 + Math.floor(Math.random() * 2_000_000_000));
    setShareMsg("");
    if (!p) countEscape(game.id, "start"); // 이어서 하기는 세지 않는다
    setPhase(p?.room === 4 ? "final" : "enter");
  }
  function clearRoom() {
    // 단서를 얻은 순간 저장되도록 방 번호를 먼저 올린다
    playSound("clue");
    setRoom((r) => r + 1);
    setPhase("cleared");
  }
  function escape() {
    playSound("win");
    writeProgress(game.id, null);
    setSaved(null);
    countEscape(game.id, "clear");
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
          <Emoji3D eager e={i < room ? r.room.emoji : "🔒"} className="h-7 w-7" />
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
            <p className="flex items-center text-sm font-bold tabular-nums">
              <span className="sr-only">걸린 시간</span><Emoji3D e="⏱️" className="mr-1 h-5 w-5" />{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")} <Emoji3D e="💡" className="ml-2 h-5 w-5" /> <span className="sr-only">힌트와 오답</span>{helps}
            </p>
          )}
          <button
            type="button"
            aria-label={sound ? "소리 끄기" : "소리 켜기"}
            onClick={() => {
              setSound(!sound);
              setSoundState(!sound);
            }}
            className="app-press -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <AppIcon name={sound ? "sound" : "mute"} />
          </button>
        </div>

        {phase === "intro" && (
          <div className="space-y-5 pt-4 text-center">
            <div className="relative h-60 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/20">
              <Backdrop scene={game.scene} />
              <span className="escape-bob absolute bottom-3 left-1/2 -ml-[4.5rem]"><Emoji3D eager e={game.emoji} className="h-36 w-36 drop-shadow-2xl" /></span>
              <Emoji3D eager e={game.guide.emoji} className="absolute bottom-2 right-4 h-20 w-20 drop-shadow-xl" />
            </div>
            <div>
              <p className="font-bold text-sun">{game.grade}학년 방탈출</p>
              <h1 className="font-display mt-1 text-4xl font-bold">{game.title}</h1>
              <p className="mt-1 text-lg font-bold">{game.tagline}</p>
            </div>
            <p className="rounded-2xl bg-white/10 p-4 text-left leading-relaxed">{game.intro}</p>
            <ul className="grid grid-cols-3 gap-2 text-sm font-bold">
              <li className="rounded-xl bg-white/10 p-3"><Emoji3D e="🚪" className="mx-auto mb-1 !block h-10 w-10" />방 4개 + 마지막 문</li>
              <li className="rounded-xl bg-white/10 p-3"><Emoji3D e="⏱️" className="mx-auto mb-1 !block h-10 w-10" />10~15분, 시간 제한 없음</li>
              <li className="rounded-xl bg-white/10 p-3"><Emoji3D e="⭐" className="mx-auto mb-1 !block h-10 w-10" />힌트를 아끼면 별 3개</li>
            </ul>
            <div className="space-y-3">
              {saved && <button type="button" onClick={() => start(saved)} className={primary}>이어서 하기 ({saved.room === 4 ? "마지막 문" : `${saved.room + 1}번 방`})</button>}
              <button type="button" onClick={() => start(null)} className={saved ? ghost : primary}>{saved ? "처음부터 새로 하기" : "탈출 시작!"}</button>
            </div>
          </div>
        )}

        {run && ticking && <div className="mb-4 mt-1">{clues}</div>}

        {scene && (
          <div className={`escape-scene relative mb-3 overflow-hidden rounded-3xl shadow-xl ring-4 ring-white/15 ${phase === "play" ? "h-24" : "h-52"}`}>
            <Backdrop scene={game.scene} />
            <p className={`absolute inset-x-0 flex items-end justify-center gap-4 ${phase === "play" ? "bottom-1" : "bottom-3"}`}>
              {scene.props.map((e, i) => (
                <Emoji3D key={i} eager e={e} className={`drop-shadow-xl ${phase === "play" ? (i === 1 ? "h-16 w-16" : "h-11 w-11") : i === 1 ? "h-28 w-28" : "h-20 w-20"}`} />
              ))}
            </p>
            <h2 className={`absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-bold ${phase === "play" ? "text-xs" : "text-base"}`}>{(phase === "cleared" ? room - 1 : room) + 1}번 방 · {scene.title}</h2>
          </div>
        )}

        {phase === "enter" && scene && (
          <div className="space-y-4">
            <Say game={game}>{scene.intro}</Say>
            <button type="button" onClick={() => { playSound("door"); setPhase("play"); }} className={primary}>방 조사하기</button>
          </div>
        )}

        {phase === "play" && run && <RoomView key={`${seed}-${room}`} data={run.rooms[room]} onHelp={help} onMiss={miss} onDone={clearRoom} />}

        {phase === "cleared" && run && scene && (
          <div className="space-y-4" role="status">
            <Say game={game}>{scene.done}</Say>
            <div className="escape-pop rounded-3xl bg-sun p-5 text-center text-ink">
              <p className="font-bold">단서 획득!</p>
              <p className="mt-1 flex items-center justify-center gap-3 text-6xl font-bold tabular-nums"><Emoji3D eager e={scene.emoji} className="h-24 w-24 drop-shadow-lg" /> {run.rooms[room - 1].clue}</p>
            </div>
            <button type="button" onClick={() => setPhase(room === 4 ? "final" : "enter")} className={primary}>{room === 4 ? "마지막 문으로!" : "다음 방으로"}</button>
          </div>
        )}

        {phase === "final" && run && (
          <div className="space-y-4">
            <h2 className="text-center font-display text-3xl font-bold"><Emoji3D eager e="🚪" className="mr-2 h-12 w-12" />마지막 문</h2>
            <Say game={game}>{game.final.text}</Say>
            <Keypad code={run.finalCode} onHelp={help} onDone={escape}>
              <p className="text-center text-sm font-bold text-ink/70">문에 그려진 그림</p>
              <p className="mt-2 flex justify-center gap-3">{run.finalOrder.map((i) => <Emoji3D key={i} eager e={run.rooms[i].room.emoji} alt={run.rooms[i].room.title} className="h-12 w-12" />)}</p>
              <FinalHint text={`첫 번째로 누를 숫자는 ${run.finalCode[0]}`} onHelp={help} />
            </Keypad>
          </div>
        )}

        {phase === "escaped" && (
          <div className="space-y-5 pt-4 text-center">
            <div className="relative h-56 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-sun">
              <Backdrop scene={game.scene} />
              <span className="escape-pop absolute bottom-3 left-1/2 -ml-16"><Emoji3D eager e="🏆" className="h-32 w-32 drop-shadow-2xl" /></span>
              <Emoji3D eager e="🎉" className="absolute bottom-3 left-4 h-16 w-16" />
              <Emoji3D eager e={game.guide.emoji} className="absolute bottom-2 right-4 h-20 w-20 drop-shadow-xl" />
            </div>
            <h1 className="font-display text-5xl font-bold">탈출 성공!</h1>
            <p role="img" aria-label={`별 ${stars}개`} className="flex justify-center gap-2">{[1, 2, 3].map((n) => <Emoji3D key={n} eager e="⭐" className={`h-16 w-16 ${n > stars ? "opacity-25 grayscale" : ""}`} />)}</p>
            <p className="text-2xl font-bold text-sun">{STAR_TITLES[stars]}</p>
            <p className="font-bold">걸린 시간 {formatTime(sec)} · 힌트와 오답 {helps}번</p>
            <div className="text-left"><Say game={game}>{game.ending}</Say></div>
            <EventTicket gameId={game.id} />
            {missed.length > 0 && (
              <details className="rounded-2xl bg-white text-left text-ink shadow-xl">
                <summary className="flex min-h-[56px] cursor-pointer items-center gap-2 px-4 font-bold"><Emoji3D e="💡" className="h-8 w-8" />틀린 문제 다시 보기 ({missed.length}개)</summary>
                <ol className="divide-y divide-ink/10 px-4">
                  {missed.map((m) => (
                    <li key={m.stem} className="space-y-1.5 py-4 leading-relaxed">
                      <p className="whitespace-pre-line font-bold">{m.stem}</p>
                      <p className="text-sm text-ink/70">내가 고른 답: {m.picked}</p>
                      <p className="font-bold text-green-800">정답: {m.answer}</p>
                      <p className="rounded-xl bg-ink/5 p-3 text-sm">{m.explanation}</p>
                    </li>
                  ))}
                </ol>
              </details>
            )}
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
    <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-sun/20 p-3 text-sm font-bold"><Emoji3D e="💡" className="h-7 w-7" />{text}</p>
  ) : (
    <button type="button" onClick={() => { setOpen(true); onHelp(); }} className="app-press mx-auto mt-3 flex min-h-[44px] items-center gap-1.5 rounded-full bg-sun/25 px-5 text-sm font-bold"><Emoji3D e="💡" /> 힌트 보기</button>
  );
}
