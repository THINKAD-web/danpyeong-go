import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "교사 로그인 — 단평GO",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center px-4 py-10 safe-bottom">
      <Link href="/" className="font-display text-3xl font-bold text-brandink">
        단평<span className="text-coral">GO</span>
      </Link>
      <h1 className="sr-only">교사 로그인</h1>
      <div className="mb-6" />
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/teacher" />
      <p className="mt-6 max-w-[400px] text-center text-xs leading-relaxed text-ink/50">
        로그인하면 단평GO{" "}
        <Link href="/terms" className="font-bold underline underline-offset-2 hover:text-brand">
          이용약관
        </Link>
        과{" "}
        <Link href="/privacy" className="font-bold underline underline-offset-2 hover:text-brand">
          개인정보처리방침
        </Link>
        이 적용돼요. 학생은 로그인 없이{" "}
        <Link href="/play" className="font-bold underline underline-offset-2 hover:text-brand">
          응시 코드로 입장
        </Link>
        해요.
      </p>
    </main>
  );
}
