"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const button = "min-h-[44px] rounded-xl border border-ink/20 bg-white px-4 text-sm font-bold hover:bg-ink/5 disabled:opacity-50";

export default function ReportActions({ itemId, done, copy }: { itemId: string; done: boolean; copy: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId, done: !done }) });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      window.alert("처리하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} onClick={() => navigator.clipboard.writeText(copy).then(() => setMsg("복사했어요"), () => setMsg("복사하지 못했어요"))}>
        <span role="status">{msg || "수정 요청용으로 복사"}</span>
      </button>
      <button type="button" disabled={busy} onClick={toggle} className={button}>{done ? "다시 열기" : "처리함"}</button>
    </div>
  );
}
