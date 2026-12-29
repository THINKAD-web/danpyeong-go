import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/page-meta";
import { COMPANY } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "계정 삭제 안내 — 단평GO",
  description:
    "단평GO 교사 계정 삭제 방법, 삭제되는 데이터, 학생 기기 기록 정리, 문의처 안내.",
  ...pageMeta("/account-deletion"),
};

export default function AccountDeletionPage() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-16">
        <header className="card p-6">
          <h1 className="font-display text-4xl font-bold">계정 삭제 안내</h1>
          <p className="mt-4 text-base leading-relaxed text-ink/70">
            단평GO 교사(회원) 계정을 삭제하는 방법과 삭제 시 처리되는 데이터를 안내합니다.
            본 페이지는 Google Play 데이터 안전 및 Apple App Store 요구사항에 따라 누구나
            로그인 없이 열람할 수 있습니다.
          </p>
        </header>

        <div className="mt-10 space-y-10 text-base leading-relaxed text-ink/80">
          <section>
            <h2 className="font-display text-2xl font-bold">
              <span className="text-brand">1.</span> 교사 계정을 앱·웹에서 직접 삭제하기
            </h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5">
              <li>
                <Link href="/sign-in" className="font-bold text-brand underline">
                  로그인
                </Link>
                합니다.
              </li>
              <li>
                교사 화면(
                <Link href="/teacher" className="font-bold text-brand underline">
                  /teacher
                </Link>
                )으로 이동합니다.
              </li>
              <li>
                상단 메뉴에서{" "}
                <Link href="/teacher/settings" className="font-bold text-brand underline">
                  계정 설정
                </Link>
                을 연 뒤, <b>회원 탈퇴 (계정 삭제)</b>를 선택합니다.
              </li>
              <li>안내에 동의하고 확인 문구를 입력하면 계정이 삭제되며 자동으로 로그아웃됩니다.</li>
            </ol>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold">
              <span className="text-brand">2.</span> 탈퇴 시 즉시 삭제되는 데이터
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>교사 회원 정보(이메일, 이름, 인증 식별자)</li>
              <li>교사가 생성한 단원평가, 문항, 학급 설정</li>
              <li>해당 평가와 연결된 학생 응시 기록(이름 또는 출석번호, 답안, 채점 결과)</li>
              <li>AI 문항 생성 등 서비스 이용 기록</li>
            </ul>
            <p className="mt-4 text-ink/70">
              자세한 보관·파기 정책은{" "}
              <Link href="/privacy" className="font-bold text-brand underline">
                개인정보처리방침
              </Link>
              을 참고해 주세요.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold">
              <span className="text-brand">3.</span> 학생 기기에 남는 연습 기록
            </h2>
            <p className="mt-4">
              방탈출·연습 모드 등에서 학생 기기(브라우저 또는 앱)의{" "}
              <b>로컬 저장소</b>에 저장되는 연습 기록은 서버 계정 삭제와 별개입니다.
              학생 또는 보호자는 기기에서 브라우저/앱 데이터를 삭제하거나, 단평GO 연습
              기록 화면의 &lsquo;기록 지우기&rsquo; 기능으로 정리할 수 있습니다.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold">
              <span className="text-brand">4.</span> 코드 테스트·응시 기록 익명화
            </h2>
            <p className="mt-4">
              교사가 평가를 삭제하지 않고 탈퇴한 경우에도 탈퇴 처리 시 해당 교사의
              평가·응시 데이터는 함께 삭제됩니다. 학기 단위로 보관 중인 다른 평가의 학생
              이름은 개인정보처리방침에 따라 매년 2월 말·8월 말에 익명화됩니다.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold">
              <span className="text-brand">5.</span> 이메일로 삭제 요청
            </h2>
            <p className="mt-4">
              로그인이 어렵거나 대리 삭제가 필요한 경우 아래로 연락해 주세요. 본인 확인 후
              처리합니다.
            </p>
            <p className="mt-3">
              이메일:{" "}
              <a href={`mailto:${COMPANY.email}`} className="font-bold text-brand underline">
                {COMPANY.email}
              </a>
            </p>
          </section>
        </div>

        <footer className="mt-16 border-t-2 border-ink/10 pt-6 text-center text-sm text-ink/40">
          <Link href="/" className="font-bold text-brand">
            ← 단평GO 홈으로 돌아가기
          </Link>
        </footer>
      </main>
      <SiteFooter />
    </>
  );
}