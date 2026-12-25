"use client";

import { useState, type ReactNode } from "react";
import { Emoji3D } from "@/components/Emoji3D";
import { playSound } from "@/lib/escape/sound";
import type { MissedQuestion } from "@/lib/escape/types";
import { LOCK_SHAPES, type RunQuestion, type RunRoom } from "@/lib/escape/engine";

/** onHelp: 힌트를 보거나 틀렸을 때 1회씩 (별점에 반영) */
type RoomProps<K extends RunRoom["kind"]> = { data: Extract<RunRoom, { kind: K }>; onHelp: () => void; onDone: () => void };
/** onMiss: 문제에서 고른 첫 오답. 탈출한 뒤 "틀린 문제 다시 보기"에 쓴다 */
type Ask = { onMiss: (m: MissedQuestion) => void };

const panel = "rounded-2xl bg-white p-4 text-ink shadow-xl sm:p-5";
const big = "app-press min-h-[52px] w-full rounded-xl px-4 py-3 text-base font-bold disabled:opacity-40";
const tile = "app-press min-h-[52px] rounded-xl border-2 px-3 py-2 font-bold";

function Feedback({ text }: { text: string }) {
  return <p role="status" className="mt-3 min-h-[1.5rem] text-center text-sm font-bold text-red-700">{text}</p>;
}

function HintBox({ text, onHelp }: { text: string; onHelp: () => void }) {
  const [open, setOpen] = useState(false);
  if (open) return <p className="mt-3 flex items-center gap-2 rounded-xl bg-sun/20 p-3 text-sm font-bold"><Emoji3D e="💡" className="h-7 w-7" />{text}</p>;
  return (
    <button type="button" onClick={() => { setOpen(true); onHelp(); }} className="app-press mx-auto mt-3 flex min-h-[44px] items-center gap-1.5 rounded-full bg-sun/25 px-5 text-sm font-bold">
      <Emoji3D e="💡" /> 힌트 보기
    </button>
  );
}

/** 문제 한 개. 한 번 틀리면 다시 고르고, 두 번 틀리면 정답과 해설을 보여 준 뒤 넘어간다 */
function Question({ q, doors, onHelp, onMiss, onNext }: { q: RunQuestion; doors?: boolean; onHelp: () => void; onNext: () => void } & Ask) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [picks, setPicks] = useState(0); // 직접 고른 오답 수 (힌트로 지운 것은 빼고)
  const [done, setDone] = useState<"" | "solved" | "shown">("");
  const [hinted, setHinted] = useState(false);
  const [msg, setMsg] = useState("");

  function pick(c: string) {
    if (done || wrong.includes(c)) return;
    if (c === q.answer) {
      playSound("right");
      setMsg("");
      setDone("solved");
      return;
    }
    playSound("wrong");
    if (picks === 0) onMiss({ stem: q.stem, picked: c, answer: q.answer, explanation: q.explanation });
    setPicks(picks + 1);
    setWrong([...wrong, c]);
    onHelp();
    // 두 번째 오답이거나 남은 보기가 정답뿐이면 찍게 하지 않고 이유를 알려 준다
    if (picks === 1 || wrong.length + 1 === q.choices.length - 1) return setDone("shown");
    setMsg(doors ? "막힌 길이에요! 다른 문을 골라 봐요." : "아쉬워요! 다시 생각해 봐요.");
  }
  function hint() {
    const c = q.choices.find((x) => x !== q.answer && !wrong.includes(x));
    if (c) setWrong((w) => [...w, c]);
    setHinted(true);
    setMsg("");
    onHelp();
  }

  return (
    <div className={panel}>
      <p className="whitespace-pre-line text-lg font-bold leading-relaxed">{q.stem}</p>
      <div className={`mt-4 grid gap-2.5 ${doors ? "grid-cols-3" : "sm:grid-cols-2"}`}>
        {q.choices.map((c) => {
          const out = wrong.includes(c);
          const hit = done !== "" && c === q.answer;
          return (
            <button
              key={c}
              type="button"
              onClick={() => pick(c)}
              disabled={out || (done !== "" && !hit)}
              className={
                doors
                  ? `app-press flex min-h-[9rem] flex-col items-center justify-center gap-2 rounded-t-[3rem] border-4 px-1.5 pb-3 pt-5 text-center text-sm font-bold leading-snug sm:text-base ${hit ? "border-green-600 bg-green-100" : "border-amber-900 bg-amber-100"} disabled:opacity-35`
                  : `${tile} text-left ${hit ? "border-green-600 bg-green-100" : "border-ink/20 bg-white"} disabled:opacity-35 ${out ? "line-through" : ""}`
              }
            >
              {doors && <Emoji3D eager e={hit ? "🔓" : out ? "🧱" : "🚪"} className="h-14 w-14" />}
              {c}
            </button>
          );
        })}
      </div>
      {done ? (
        <div role="status" className="mt-4">
          {picks > 0 ? (
            <div className={`rounded-xl p-4 leading-relaxed ${done === "shown" ? "bg-sun/25" : "bg-green-50"}`}>
              <p className="font-bold">{done === "shown" ? <>괜찮아요! 정답은 “{q.answer}”</> : "맞혔어요!"}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold"><Emoji3D e="💡" /> 왜 그럴까요?</p>
              <p className="mt-1">{q.explanation}</p>
            </div>
          ) : (
            <p className="rounded-xl bg-green-50 p-3 text-sm leading-relaxed"><b className="text-green-800">정답!</b> {q.explanation}</p>
          )}
          <button type="button" autoFocus onClick={onNext} className={`${big} mt-3 bg-brand text-white`}>계속하기</button>
        </div>
      ) : (
        <>
          <Feedback text={msg} />
          {!hinted && wrong.length < q.choices.length - 2 && (
            <button type="button" onClick={hint} className="app-press mx-auto flex min-h-[44px] items-center gap-1.5 rounded-full bg-sun/25 px-5 text-sm font-bold">
              <Emoji3D e="💡" /> 힌트: 틀린 {doors ? "문" : "답"} 하나 지우기
            </button>
          )}
        </>
      )}
    </div>
  );
}

function Steps({ now, total }: { now: number; total: number }) {
  return <p className="mb-2 text-center text-sm font-bold text-white/90">{total}개 중 {now}번째</p>;
}

/** 숫자 자물쇠 — 네 자리를 누르면 바로 확인한다 */
export function Keypad({ code, onHelp, onDone, children }: { code: string; onHelp: () => void; onDone: () => void; children: ReactNode }) {
  const [typed, setTyped] = useState("");
  const [msg, setMsg] = useState("");
  const [miss, setMiss] = useState(0);
  function press(d: string) {
    if (typed.length >= code.length) return;
    const next = typed + d;
    setMsg("");
    if (next.length < code.length) {
      playSound("key");
      return setTyped(next);
    }
    if (next === code) {
      setTyped(next);
      onDone();
      return;
    }
    setTyped("");
    playSound("wrong");
    setMiss(miss + 1);
    setMsg(miss > 0 ? "덜컹! 번호가 달라요. 그림 순서를 보고, 어려우면 힌트를 눌러 봐요." : "덜컹! 번호가 달라요. 다시 살펴봐요.");
    onHelp();
  }
  return (
    <div className={panel}>
      {children}
      <div aria-label={`누른 숫자 ${typed || "없음"}`} className="mx-auto mt-4 flex justify-center gap-2">
        {[...code].map((_, i) => (
          <span key={i} className="flex h-14 w-12 items-center justify-center rounded-xl bg-ink text-2xl font-bold tabular-nums text-sun">{typed[i] ?? "·"}</span>
        ))}
      </div>
      <Feedback text={msg} />
      <div className="mx-auto grid max-w-[17rem] grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className="app-press h-14 rounded-xl bg-ink/10 text-xl font-bold">{d}</button>
        ))}
        <span />
        <button type="button" onClick={() => press("0")} className="app-press h-14 rounded-xl bg-ink/10 text-xl font-bold">0</button>
        <button type="button" onClick={() => setTyped((t) => t.slice(0, -1))} aria-label="한 자리 지우기" className="app-press h-14 rounded-xl bg-ink/10 text-sm font-bold">지우기</button>
      </div>
    </div>
  );
}

export function LockRoom({ data, onHelp, onMiss, onDone }: RoomProps<"lock"> & Ask) {
  const [step, setStep] = useState(0);
  const stickers = (
    <ul className="mb-3 flex justify-center gap-2">
      {LOCK_SHAPES.map((s, i) => (
        <li key={s} className="flex h-16 w-14 flex-col items-center justify-center rounded-xl bg-white text-ink shadow-lg">
          <Emoji3D eager e={s} className="h-8 w-8" />
          <b className="text-lg tabular-nums">{i < step ? data.digits[i] : "?"}</b>
        </li>
      ))}
    </ul>
  );
  if (step < data.questions.length)
    return (
      <>
        {stickers}
        <Steps now={step + 1} total={data.questions.length} />
        <Question key={step} q={data.questions[step]} onHelp={onHelp} onMiss={onMiss} onNext={() => setStep(step + 1)} />
      </>
    );
  return (
    <>
      {stickers}
      <Keypad code={data.code} onHelp={onHelp} onDone={onDone}>
        <p className="text-center font-bold">자물쇠에 그림이 그려져 있어요. 같은 그림 스티커의 숫자를 차례로 눌러요!</p>
        <p className="mt-3 flex justify-center gap-3">{data.order.map((i) => <Emoji3D key={i} eager e={LOCK_SHAPES[i]} alt={LOCK_SHAPES[i]} className="h-11 w-11" />)}</p>
        <HintBox onHelp={onHelp} text={`첫 번째 그림 ${LOCK_SHAPES[data.order[0]]} 스티커의 숫자는 ${data.code[0]}이에요.`.replace(/([2459])이에요/, "$1예요")} />
      </Keypad>
    </>
  );
}

export function DoorsRoom({ data, onHelp, onMiss, onDone }: RoomProps<"doors"> & Ask) {
  const [step, setStep] = useState(0);
  const total = data.questions.length;
  return (
    <>
      <p aria-hidden className="mb-2 flex h-8 items-center justify-center gap-2">{Array.from({ length: total }, (_, i) => (i < step ? <Emoji3D key={i} e="👣" className="h-8 w-8" /> : <span key={i} className="h-3 w-3 rounded-full bg-white/40" />))}</p>
      <Steps now={step + 1} total={total} />
      <Question key={step} doors q={data.questions[step]} onHelp={onHelp} onMiss={onMiss} onNext={() => (step + 1 < total ? setStep(step + 1) : onDone())} />
    </>
  );
}

/** 항목을 차례로 눌러 순서를 맞춘다. 다 고르면 바로 확인하고, 틀리면 맞은 앞부분은 남긴다 */
function Sequence({ items, solution, inline, onHelp, onDone }: { items: string[]; solution: string[]; inline?: boolean; onHelp: () => void; onDone: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [msg, setMsg] = useState("");
  const [miss, setMiss] = useState(0);
  function toggle(i: number) {
    setMsg("");
    if (picked.includes(i)) return setPicked(picked.slice(0, picked.indexOf(i)));
    const next = [...picked, i];
    setPicked(next);
    if (next.length < items.length) return playSound("key");
    const bad = next.findIndex((n, k) => items[n] !== solution[k]);
    if (bad === -1) return onDone();
    playSound("wrong");
    setPicked(next.slice(0, bad));
    setMiss(miss + 1);
    const good = bad === 0 ? "" : `앞의 ${bad}개는 맞았어요! `;
    // 두 번째부터는 틀린 자리에 올 것을 알려 준다
    if (miss > 0) setMsg(`${good}${bad + 1}번째는 “${solution[bad]}”`);
    else setMsg(good ? `${good}그다음부터 다시 눌러 봐요.` : "순서가 달라요. 처음부터 다시 눌러 봐요.");
    onHelp();
  }
  return (
    <>
      <div className={`mt-4 gap-2.5 ${inline ? "flex flex-wrap justify-center" : "grid"}`}>
        {items.map((t, i) => {
          const n = picked.indexOf(i);
          return (
            <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={n >= 0} className={`${tile} flex items-center gap-3 text-left ${inline ? "min-w-[4.5rem] justify-center text-2xl" : ""} ${n >= 0 ? "border-brand bg-brand/10" : "border-ink/20 bg-white"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${n >= 0 ? "bg-brand text-white" : "bg-ink/10"}`}>{n >= 0 ? n + 1 : ""}</span>
              {t}
            </button>
          );
        })}
      </div>
      <Feedback text={msg} />
    </>
  );
}

export function OrderRoom({ data, onHelp, onDone }: RoomProps<"order">) {
  return (
    <div className={panel}>
      <p className="text-center text-lg font-bold">{data.prompt}</p>
      <p className="mt-1 text-center text-sm text-ink/70">잘못 눌렀으면 한 번 더 눌러 취소할 수 있어요.</p>
      <Sequence items={data.items} solution={data.solution} onHelp={onHelp} onDone={onDone} />
      <HintBox onHelp={onHelp} text={`가장 먼저 누를 것은 “${data.solution[0]}”, 마지막은 “${data.solution[data.solution.length - 1]}”`} />
    </div>
  );
}

export function WordRoom({ data, onHelp, onMiss, onDone }: RoomProps<"word"> & Ask) {
  const [step, setStep] = useState(0);
  const total = data.questions.length;
  if (step < total)
    return (
      <>
        <ul className="mb-3 flex justify-center gap-2">
          {data.tiles.map((t, i) => (
            <li key={i} className="flex h-14 w-12 items-center justify-center rounded-xl bg-white text-2xl font-bold text-ink shadow-lg">{i < step ? t : "?"}</li>
          ))}
        </ul>
        <Steps now={step + 1} total={total} />
        <Question key={step} q={data.questions[step]} onHelp={onHelp} onMiss={onMiss} onNext={() => setStep(step + 1)} />
      </>
    );
  if (data.room.kind !== "word") return null;
  return (
    <div className={panel}>
      <p className="text-center text-sm font-bold text-ink/70">글자를 차례로 눌러 낱말을 완성해요</p>
      <p className="mt-2 rounded-xl bg-ink/5 p-3 text-center text-lg font-bold">“{data.room.riddle}”</p>
      <Sequence inline items={data.tiles} solution={data.letters} onHelp={onHelp} onDone={onDone} />
      <HintBox onHelp={onHelp} text={`첫 글자는 “${data.letters[0]}”`} />
    </div>
  );
}

export function MatchRoom({ data, onHelp, onDone }: RoomProps<"match">) {
  const [left, setLeft] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const answer = new Map(data.pairs);
  const doneRight = new Set(found.map((l) => answer.get(l)));
  function pickRight(r: string) {
    if (!left) return setMsg("왼쪽 카드를 먼저 골라요.");
    if (answer.get(left) !== r) {
      playSound("wrong");
      // 같은 카드를 두 번 틀리면 짝을 알려 준다
      setMsg(missed.includes(left) ? `“${left}”의 짝은 “${answer.get(left)}”` : `“${left}”의 짝은 “${r}”이 아니에요. 다시 찾아봐요!`.replace(/([가-힣])”이 아/, (m, ch: string) => ((ch.charCodeAt(0) - 0xac00) % 28 ? m : `${ch}”가 아`)));
      setMissed([...missed, left]);
      setLeft(null);
      onHelp();
      return;
    }
    const next = [...found, left];
    setFound(next);
    setLeft(null);
    setMsg("");
    if (next.length === data.pairs.length) onDone();
    else playSound("right");
  }
  const rest = data.pairs.find(([l]) => !found.includes(l));
  const cls = (state: "on" | "done" | "") => `${tile} w-full text-sm leading-snug sm:text-base ${state === "done" ? "border-green-600 bg-green-100" : state === "on" ? "border-brand bg-brand/10" : "border-ink/20 bg-white"}`;
  if (data.room.kind !== "match") return null;
  return (
    <div className={panel}>
      <p className="text-center text-lg font-bold">{data.room.prompt}</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="grid gap-2.5">
          {data.pairs.map(([l]) => (
            <button key={l} type="button" disabled={found.includes(l)} aria-pressed={left === l} onClick={() => { playSound("key"); setLeft(l); setMsg(""); }} className={cls(found.includes(l) ? "done" : left === l ? "on" : "")}>{l}</button>
          ))}
        </div>
        <div className="grid gap-2.5">
          {data.right.map((r) => (
            <button key={r} type="button" disabled={doneRight.has(r)} onClick={() => pickRight(r)} className={cls(doneRight.has(r) ? "done" : "")}>{r}</button>
          ))}
        </div>
      </div>
      <Feedback text={msg} />
      {rest && <HintBox key={rest[0]} onHelp={onHelp} text={`“${rest[0]}”의 짝은 “${rest[1]}”`} />}
    </div>
  );
}
