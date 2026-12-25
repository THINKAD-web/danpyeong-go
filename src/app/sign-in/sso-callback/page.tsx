import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "교사 로그인 — 단평GO",
  robots: { index: false },
};

// 구글·카카오·네이버에서 돌아오는 곳. <SignIn> 의 기본 처리는 새 회원의 이메일 인증 단계를
// Clerk 기본 화면(accounts.*)으로 보내 약관 동의를 건너뛰므로, 다음 단계를 모두 우리 화면으로 지정한다.
export default function SignInCallbackPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-4 py-10 safe-bottom">
      <p className="font-display text-xl font-bold" role="status">
        로그인하고 있어요…
      </p>
      {/* 새 회원일 때 자동 가입 방지 확인이 여기에 나타난다 */}
      <div id="clerk-captcha" />
      <AuthenticateWithRedirectCallback
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        firstFactorUrl="/sign-in/factor-one"
        secondFactorUrl="/sign-in/factor-two"
        resetPasswordUrl="/sign-in/reset-password"
        continueSignUpUrl="/sign-up/continue"
        verifyEmailAddressUrl="/sign-up/verify-email-address"
        verifyPhoneNumberUrl="/sign-up/verify-phone-number"
        signInFallbackRedirectUrl="/teacher"
        signUpFallbackRedirectUrl="/teacher"
      />
    </main>
  );
}
