"use client";

import { useEffect, useState } from "react";
import { Emoji3D } from "@/components/Emoji3D";
import { dayLabel, formatCode } from "@/lib/event/rules";

type Ticket = { code: string; title: string; endDay: string };

/** 탈출에 성공했을 때, 열린 이벤트가 있으면 응모 코드를 보여 준다 */
export default function EventTicket({ gameId }: { gameId: string }) {
  const [t, setT] = useState<Ticket | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/event/code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gameId }) })
      .then((r) => (r.status === 200 ? r.json() : null))
      .then((d: Ticket | null) => alive && setT(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [gameId]);

  if (!t) return null;
  const url = `${window.location.origin}/event#${t.code}`;
  async function send() {
    const text = `단평GO 방탈출에 성공했어요! 응모 코드: ${formatCode(t!.code)}`;
    try {
      if (navigator.share) await navigator.share({ title: t!.title, text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setMsg("주소를 복사했어요. 보호자에게 붙여 넣어 보내 주세요.");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setMsg("코드를 보호자에게 보여 주세요.");
    }
  }
  return (
    <section aria-label="이벤트 응모 코드" className="rounded-3xl bg-white p-5 text-center text-ink shadow-xl">
      <p className="flex items-center justify-center gap-2 font-bold"><Emoji3D e="🎁" className="h-9 w-9" />{t.title}</p>
      <p className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-sun/20 py-3 text-3xl font-bold tracking-wider">{formatCode(t.code)}</p>
      <p className="mt-2 text-sm">이 코드를 <b>보호자에게 보여 주세요.</b> {dayLabel(t.endDay)}까지 응모할 수 있어요. 화면을 나가면 사라지니 캡처해 두면 좋아요.</p>
      <button type="button" onClick={send} className="app-press mt-3 min-h-[48px] w-full rounded-xl bg-brand px-5 font-bold text-white">보호자에게 보내기</button>
      {msg && <p role="status" className="mt-2 text-sm font-bold">{msg}</p>}
    </section>
  );
}
