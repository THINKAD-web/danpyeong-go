"use client";

import { useClerk } from "@clerk/nextjs";
import { useState } from "react";

export function DeleteAccountSection() {
  const { signOut } = useClerk();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirmPhrase = "탈퇴합니다";
  const canSubmit = typed.trim() === confirmPhrase && !busy;

  async function handleDelete() {
    if (!canSubmit) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/teacher/account", { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }
      await signOut({ redirectUrl: "/" });
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card border-2 border-coral/40 p-6">
      <h2 className="font-display text-xl font-bold text-coral">회원 탈퇴 (계정 삭제)</h2>
      <p className="mt-2 text-base leading-relaxed text-ink/70">
        탈퇴하면 교사 계정과 아래 데이터가 <b>즉시 영구 삭제</b>되며 복구할 수 없습니다.
      </p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base text-ink/70">
        <li>교사 프로필(이메일, 이름) 및 로그인 계정</li>
        <li>생성한 단원평가, 문항, 학급 정보</li>
        <li>해당 평가에 연결된 학생 응시 기록(이름·답안·채점 결과)</li>
        <li>AI 문항 생성 이용 기록</li>
      </ul>
      <p className="mt-3 text-sm text-ink/50">
        학생 기기에 저장된 연습 기록(방탈출·연습 모드)은 앱/브라우저에서 별도로 삭제할 수 있습니다.
      </p>

      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setTyped("");
          setError("");
        }}
        className="mt-5 min-h-[44px] rounded-xl border-2 border-coral bg-coral/10 px-5 py-2.5 text-base font-bold text-coral transition hover:bg-coral/20"
      >
        회원 탈퇴하기
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div className="card w-full max-w-md p-6">
            <h3 id="delete-account-title" className="font-display text-2xl font-bold">
              정말 탈퇴할까요?
            </h3>
            <p className="mt-2 text-base leading-relaxed text-ink/70">
              교사 계정, 만든 단원평가·문항, 학생 응시 데이터가 모두 삭제됩니다. 이 작업은
              되돌릴 수 없습니다.
            </p>
            <label className="mt-4 block text-sm font-bold text-ink/80">
              확인을 위해 아래에 <span className="text-coral">{confirmPhrase}</span>를 입력해 주세요.
            </label>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-ink px-4 py-3 text-base"
              autoComplete="off"
              disabled={busy}
            />
            {error && <p className="mt-3 text-sm font-bold text-coral">{error}</p>}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={busy}
                className="card min-h-[44px] bg-white px-5 py-2.5 text-base font-bold"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={!canSubmit}
                className="min-h-[44px] rounded-xl bg-coral px-5 py-2.5 text-base font-bold text-white transition enabled:hover:opacity-90 disabled:opacity-40"
              >
                {busy ? "처리 중…" : "탈퇴하기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}