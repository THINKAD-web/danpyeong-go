"use client";

import { SignUp, useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";
import { hasCurrentConsent, PRIVACY_VERSION, TERMS_VERSION } from "@/lib/consent";

// 구글·카카오·네이버에 다녀오면 화면이 새로 열려 체크가 풀린다. 같은 탭에서 방금 한 동의를 이어 준다.
const KEY = "dpg-signup-consent";
const KEEP_MS = 30 * 60 * 1000;

const consentOf = (agreedAt: string) => ({ terms: TERMS_VERSION, privacy: PRIVACY_VERSION, agreedAt });

function readAgreedAt(): string | null {
  try {
    const c = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
    const age = Date.now() - Date.parse(c?.agreedAt);
    return hasCurrentConsent({ consent: c }) && age >= 0 && age < KEEP_MS ? c.agreedAt : null;
  } catch {
    return null;
  }
}

export default function SignUpWithConsent() {
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [agreedAt, setAgreedAt] = useState<string | null>(null);
  const all = terms && privacy;
  const clerk = useClerk();

  // 가입을 진행하다 돌아온 화면(/sign-up/…)에서만 되살린다 — 처음부터 가입하면 다시 동의를 받는다
  useEffect(() => {
    const saved = window.location.pathname.startsWith("/sign-up/") ? readAgreedAt() : null;
    if (!saved) return;
    setTerms(true);
    setPrivacy(true);
    setAgreedAt(saved);
  }, []);

  function update(nextTerms: boolean, nextPrivacy: boolean) {
    setTerms(nextTerms);
    setPrivacy(nextPrivacy);
    const at = nextTerms && nextPrivacy ? new Date().toISOString() : null;
    setAgreedAt(at);
    try {
      if (at) window.sessionStorage.setItem(KEY, JSON.stringify(consentOf(at)));
      else window.sessionStorage.removeItem(KEY);
    } catch {
      // 저장하지 못하면 돌아왔을 때 다시 동의를 받는다
    }
    // 로그인 화면에서 넘어온 새 회원은 이미 가입이 시작돼 있어 여기서 동의 기록을 붙인다.
    // 실패해도 교사 화면(ConsentGate)에서 다시 받는다.
    const started = clerk.client?.signUp;
    if (at && started?.id && started.status === "missing_requirements") {
      void started.update({ unsafeMetadata: { consent: consentOf(at) } }).catch(() => {});
    }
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
            unsafeMetadata={{ consent: consentOf(agreedAt) }}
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
