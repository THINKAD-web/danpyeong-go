"use client";

import { useEffect, useState } from "react";
import { REPORT_REASONS, REASON_KEYS, type ReportReason } from "@/lib/question-report";

const KEY = "dpg-reported-v1";
function readSent(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** 문제 오류 신고 — 이유만 고른다. 같은 기기에서는 문항마다 한 번만 보낸다 */
export function ReportQuestion({ itemId }: { itemId: string }) {
  const [state, setState] = useState<"idle" | "open" | "busy" | "sent">("idle");
  const [error, setError] = useState("");
  useEffect(() => {
    setState(readSent().includes(itemId) ? "sent" : "idle");
    setError("");
  }, [itemId]);

  async function send(reason: ReportReason) {
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/practice/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId, reason }) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      try {
        window.localStorage.setItem(KEY, JSON.stringify([...readSent(), itemId].slice(-300)));
      } catch {
        // 저장할 수 없으면 다음에 다시 신고할 수 있을 뿐이다
      }
      setState("sent");
    } catch (e) {
      setError((e instanceof Error && e.message.endsWith(".") && e.message) || "보내지 못했어요. 인터넷 연결을 확인해 주세요.");
      setState("open");
    }
  }

  if (state === "sent") return <p role="status" className="mt-2 text-sm font-bold text-ink/70">알려 줘서 고마워요! 확인해 볼게요.</p>;
  if (state === "idle")
    return <button type="button" onClick={() => setState("open")} className="mt-1 inline-flex min-h-[44px] items-center text-sm text-ink/70 underline underline-offset-4">문제가 이상해요</button>;
  return (
    <div className="mt-2">
      <p className="text-sm font-bold">무엇이 이상한가요?</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {REASON_KEYS.map((r) => (
          <button key={r} type="button" disabled={state === "busy"} onClick={() => send(r)} className="min-h-[44px] rounded-full border-2 border-ink/20 bg-white px-3.5 text-sm font-bold text-ink disabled:opacity-50">{REPORT_REASONS[r]}</button>
        ))}
        <button type="button" onClick={() => setState("idle")} className="min-h-[44px] px-2 text-sm text-ink/70 underline underline-offset-4">닫기</button>
      </div>
      {error && <p role="alert" className="mt-1 text-sm font-bold text-[#b3261e]">{error}</p>}
    </div>
  );
}
