"use client";

import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/consent";

export default function SignUpWithConsent() {
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [agreedAt, setAgreedAt] = useState<string | null>(null);
  const all = terms && privacy;

  function update(nextTerms: boolean, nextPrivacy: boolean) {
    setTerms(nextTerms);
    setPrivacy(nextPrivacy);
    setAgreedAt(nextTerms && nextPrivacy ? new Date().toISOString() : null);
  }

  return (
    <div className="w-full max-w-[400px]">
      <section className="card p-5" aria-labelledby="consent-title">
        <h2 id="consent-title" className="font-display text-xl font-bold">
          약관 동의
        </h2>
        <p className="mt-1 text-sm text-ink/60">교사 회원가입을 하려면 아래 내용에 동의해 주세요.</p>

        <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-brand/5 px-3 font-bold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[#3d5af1]"
            checked={all}
            onChange={(e) => update(e.target.checked, e.target.checked)}
          />
          모두 동의합니다
        </label>

        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-center justify-between gap-2">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 accent-[#3d5af1]"
                checked={terms}
                onChange={(e) => update(e.target.checked, privacy)}
              />
              <span>
                <b className="text-coral">[필수]</b> 이용약관 동의
              </span>
            </label>
            <Link href="/terms" target="_blank" className="shrink-0 text-xs font-bold text-brand underline underline-offset-4">
              보기
            </Link>
          </li>
          <li className="flex items-center justify-between gap-2">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 accent-[#3d5af1]"
                checked={privacy}
                onChange={(e) => update(terms, e.target.checked)}
              />
              <span>
                <b className="text-coral">[필수]</b> 개인정보 수집·이용 동의
              </span>
            </label>
            <Link href="/privacy" target="_blank" className="shrink-0 text-xs font-bold text-brand underline underline-offset-4">
              보기
            </Link>
          </li>
        </ul>
        <p className="mt-2 text-xs text-ink/50">
          수집 항목: 이메일, 이름(닉네임), 인증 식별자 · 목적: 회원 식별과 서비스 제공 · 보유 기간: 탈퇴 시까지
        </p>
      </section>

      <div className="mt-5">
        {all && agreedAt ? (
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/teacher"
            // 동의 기록 — 가입한 교사 계정(Clerk)에 함께 저장된다
            unsafeMetadata={{ consent: { terms: TERMS_VERSION, privacy: PRIVACY_VERSION, agreedAt } }}
          />
        ) : (
          <p className="rounded-xl border-2 border-dashed border-ink/20 p-5 text-center text-sm text-ink/50" role="status">
            필수 항목에 모두 동의하면 가입 방법(이메일·구글 등)이 나타나요.
          </p>
        )}
      </div>

    </div>
  );
}
