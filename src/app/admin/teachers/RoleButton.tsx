"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RoleButton({ id, name, isAdmin }: { id: string; name: string; isAdmin: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change() {
    const ask = isAdmin
      ? `${name} 선생님의 관리자 권한을 해제할까요?`
      : `${name} 선생님을 관리자로 지정할까요?\n모든 교사의 이름·이메일을 보고, 단원과 관리자 권한을 바꿀 수 있게 돼요.`;
    if (!window.confirm(ask)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: isAdmin ? "TEACHER" : "ADMIN" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      router.refresh();
    } catch (e) {
      setError((e instanceof Error && e.message) || "바꾸지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" disabled={busy} onClick={change} className="min-h-[44px] rounded-xl border border-ink/20 px-3 text-sm font-bold hover:bg-ink/5 disabled:opacity-50">
        {isAdmin ? "관리자 해제" : "관리자 지정"}
      </button>
      {error && <p role="alert" className="mt-1 text-xs font-bold text-red-700">{error}</p>}
    </>
  );
}
