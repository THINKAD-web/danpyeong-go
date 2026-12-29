import Link from "next/link";
import type { Metadata } from "next";
import { currentTeacher } from "@/lib/auth";
import { TeacherUserMenu } from "@/components/TeacherUserMenu";
import { DeleteAccountSection } from "./DeleteAccountSection";

export const metadata: Metadata = {
  title: "계정 설정 — 단평GO",
};

export const dynamic = "force-dynamic";

export default async function TeacherSettingsPage() {
  const teacher = await currentTeacher();

  return (
    <main className="mx-auto max-w-2xl px-4 py-5 sm:px-6 md:py-12">
      <nav className="mb-6 flex items-center justify-between">
        <Link href="/teacher" className="text-sm font-bold text-brand hover:underline">
          ← 내 단원평가
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink/60">{teacher.name} 선생님</span>
          <TeacherUserMenu />
        </div>
      </nav>

      <h1 className="font-display text-3xl font-bold">계정 설정</h1>
      <p className="mt-2 text-base text-ink/60">로그인 정보와 회원 탈퇴를 관리합니다.</p>

      <div className="mt-8">
        <section className="card p-6">
          <h2 className="font-display text-xl font-bold">로그인 계정</h2>
          <p className="mt-2 text-base text-ink/70">
            이메일·비밀번호·간편 로그인 연결은 아래 프로필 메뉴에서 변경할 수 있습니다.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <TeacherUserMenu />
            <span className="text-sm text-ink/50">프로필 · 로그아웃</span>
          </div>
        </section>

        <div className="mt-6">
          <DeleteAccountSection />
        </div>

        <p className="mt-6 text-center text-sm text-ink/50">
          <Link href="/account-deletion" className="text-brand underline underline-offset-2">
            계정 삭제 안내 (앱 스토어 공개 페이지)
          </Link>
        </p>
      </div>
    </main>
  );
}