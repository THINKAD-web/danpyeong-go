"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = { id: string; body: { action: string; entryId?: string; sent?: boolean }; ask?: string; primary?: boolean; goTo?: string; children: React.ReactNode };

export default function ActionButton({ id, body, ask, primary, goTo, children }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run() {
    if (ask && !window.confirm(ask)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/events/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => null);
      if (!res.ok) window.alert(data?.error ?? "처리하지 못했어요. 다시 시도해 주세요.");
      else if (goTo) router.push(goTo);
      router.refresh();
    } catch {
      window.alert("인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" disabled={busy} onClick={run} className={`min-h-[44px] rounded-xl px-4 text-sm font-bold disabled:opacity-50 ${primary ? "bg-brand text-white" : "border border-ink/20 bg-white hover:bg-ink/5"}`}>
      {children}
    </button>
  );
}
