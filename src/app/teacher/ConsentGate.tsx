"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { hasCurrentConsent, PRIVACY_VERSION, TERMS_VERSION } from "@/lib/consent";

// 동의 기록이 없는 교사(베타 가입자, 로그인 화면에서 구글로 바로 가입한 경우)나
// 약관이 바뀐 뒤 처음 들어온 교사에게 한 번 동의를 받는다. 기록은 Clerk 계정의 unsafeMetadata.consent.
export default function ConsentGate() {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (!isLoaded || !user || done || hasCurrentConsent(user.unsafeMetadata)) return null;

  const isReconsent = Boolean((user.unsafeMetadata as { consent?: unknown })?.consent);

  async function agree() {
    if (!user) return;
    setSaving(true);
    setError("");
    try {
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          consent: { terms: TERMS_VERSION, privacy: PRIVACY_VERSION, agreedAt: new Date().toISOString() },
        },
      });
      setDone(true);
    } catch {
      setError("저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="consent-gate-title">
      <div className="card w-full max-w-md p-6">
        <h2 id="consent-gate-title" className="font-display text-2xl font-bold">
          {isReconsent ? "약관이 바뀌었어요" : "약관에 동의해 주세요"}
        </h2>
        <p className="mt-2 text-sm text-ink/60">
          단평GO 운영사가 주식회사 싱커드로 바뀌면서 이용약관과 개인정보처리방침을 새로 마련했어요(2026년 12월 30일 시행).
          계속 쓰려면 아래 항목에 동의해 주세요. 만든 평가와 결과는 그대로 있어요.
        </p>

        <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-brand/5 px-3 font-bold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[#3d5af1]"
            checked={terms && privacy}
            onChange={(e) => {
              setTerms(e.target.checked);
              setPrivacy(e.target.checked);
            }}
          />
          모두 동의합니다
        </label>
        <ul className="mt-3 space-y-1 text-sm">
          <li className="flex items-center justify-between gap-2">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-[#3d5af1]" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>
                <b className="text-coral">[필수]</b> 이용약관 동의
              </span>
            </label>
            <Link href="/terms" target="_blank" className="text-xs font-bold text-brand underline underline-offset-4">
              보기
            </Link>
          </li>
          <li className="flex items-center justify-between gap-2">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-[#3d5af1]" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
              <span>
                <b className="text-coral">[필수]</b> 개인정보 수집·이용 동의
              </span>
            </label>
            <Link href="/privacy" target="_blank" className="text-xs font-bold text-brand underline underline-offset-4">
              보기
            </Link>
          </li>
        </ul>

        {error && (
          <p className="mt-3 text-sm font-bold text-coral" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={agree}
          disabled={!terms || !privacy || saving}
          className="card mt-5 min-h-[52px] w-full bg-brand font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? "저장하는 중…" : "동의하고 계속하기"}
        </button>
        <button
          type="button"
          onClick={() => signOut({ redirectUrl: "/" })}
          className="mt-3 w-full text-center text-xs font-bold text-ink/40 underline underline-offset-4"
        >
          동의하지 않고 로그아웃
        </button>
      </div>
    </div>
  );
}
