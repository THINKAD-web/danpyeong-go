import type { Metadata } from "next";
import Link from "next/link";
import SignUpWithConsent from "./SignUpWithConsent";

export const metadata: Metadata = {
  title: "교사 회원가입 — 단평GO",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center px-4 py-10 safe-bottom">
      <Link href="/" className="font-display text-3xl font-bold text-brandink">
        단평<span className="text-coral">GO</span>
      </Link>
      <h1 className="font-display mt-2 mb-6 text-2xl font-bold">교사 회원가입</h1>
      <SignUpWithConsent />
    </main>
  );
}
