import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter, { COMPANY } from "@/components/SiteFooter";
import { List, OrderedList, Section, Table } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "이용약관 — 단평GO",
  description: "단평GO 서비스 이용 조건, 회원과 회사의 권리·의무, 유료 멤버십과 책임에 관한 약관입니다.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-16">
        <nav className="mb-10 hidden md:flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-bold text-brandink">
            단평<span className="text-coral">GO</span>
          </Link>
          <Link href="/" className="text-sm font-bold text-brand">
            ← 홈으로
          </Link>
        </nav>

        <header className="card p-6">
          <h1 className="font-display text-4xl font-bold">이용약관</h1>
          <p className="mt-3 inline-block rounded-full border-2 border-ink bg-sun/30 px-3 py-1 text-sm font-bold">
            공고일 · 2026년 12월 23일 · 시행일 · 2026년 12월 30일
          </p>
          <p className="mt-4 text-ink/70">
            이 약관은 {COMPANY.name}(이하 &ldquo;회사&rdquo;)가 제공하는 단평GO(이하 &ldquo;서비스&rdquo;)를 이용하는
            조건과 절차, 회사와 이용자의 권리·의무를 정합니다.
          </p>
        </header>

        <div className="mt-10 space-y-10">
          <Section n="1" title="용어의 뜻">
            <List
              items={[
                "회원: 이 약관에 동의하고 교사 계정으로 가입한 사람",
                "학생 이용자: 회원이 배포한 응시 코드로 평가에 참여하는 사람(가입하지 않음)",
                "공개 이용자: 가입하지 않고 공개 문제·내 공부 기록 등 공개 기능을 쓰는 사람",
                "평가: 회원이 서비스에서 만들거나 고친 단원평가와 그 문항",
                "유료 멤버십: Pro 월 멤버십, Pro 연 멤버십, 학교 라이선스",
              ]}
            />
          </Section>

          <Section n="2" title="약관의 게시와 변경">
            <List
              items={[
                "회사는 이 약관을 서비스 하단에 게시합니다.",
                "회사는 관련 법령을 어기지 않는 범위에서 약관을 바꿀 수 있으며, 적용일 7일 전(회원에게 불리한 변경은 30일 전)부터 서비스 화면과 이메일로 알립니다.",
                "회원이 바뀐 약관에 동의하지 않으면 적용일 전까지 탈퇴할 수 있습니다. 적용일 이후에도 계속 이용하면 동의한 것으로 봅니다.",
              ]}
            />
          </Section>

          <Section n="3" title="회원가입과 계정">
            <List
              items={[
                "회원가입은 이 약관과 개인정보처리방침에 동의하고 이메일 인증을 마치면 완료됩니다.",
                "회원은 자기 계정을 다른 사람에게 빌려주거나 넘길 수 없으며, 계정 관리 책임은 회원에게 있습니다.",
                "다른 사람의 정보를 도용하거나 거짓 정보로 가입한 경우 회사는 가입을 거절하거나 이용을 제한할 수 있습니다.",
              ]}
            />
          </Section>

          <Section n="4" title="서비스 내용">
            <List
              items={[
                "AI를 활용한 단원평가 문항 생성과 편집",
                "평가 배포(응시 코드), 학생 응시, 자동 채점과 결과 리포트",
                "가입 없이 이용하는 공개 문제와 내 공부 기록(기기에만 저장)",
                "유료 멤버십에 포함된 추가 기능(멤버십 안내 페이지 참고)",
              ]}
            />
            <p className="mt-3 text-ink/80">
              회사는 운영상·기술상 필요에 따라 서비스 내용을 바꿀 수 있으며, 회원에게 중요한 변경은 미리 알립니다.
            </p>
          </Section>

          <Section n="5" title="AI가 만든 문항">
            <List
              items={[
                "AI가 만든 문항과 정답·해설은 회사가 검증 절차를 거치지만 오류가 있을 수 있습니다.",
                "회원은 평가를 학생에게 배포하기 전에 문항·정답·해설을 직접 확인해야 하며, 배포한 평가의 최종 책임은 회원에게 있습니다.",
                "회사는 AI에 학년·단원·조건 등 문항 생성에 필요한 정보만 보내고, 학생의 이름이나 답안 같은 개인정보는 보내지 않습니다.",
              ]}
            />
          </Section>

          <Section n="6" title="학생 이용자와 공개 이용자">
            <List
              items={[
                "학생 이용자는 회원이 안내한 응시 코드와 이름(또는 출석번호)으로만 참여하며, 회원은 소속 학생과 법정대리인에게 이용 사실을 안내해야 합니다.",
                "공개 기능은 가입 없이 무료로 제공되며, 내 공부 기록은 이용자 기기에만 저장되어 회사가 보관하거나 복구할 수 없습니다.",
              ]}
            />
          </Section>

          <Section n="7" title="평가와 게시물의 권리">
            <List
              items={[
                "회원이 만들거나 고친 평가의 권리는 회원에게 있습니다.",
                "회사는 서비스를 제공·운영하는 데 필요한 범위(저장, 화면 표시, 회원이 정한 대상과의 공유)에서만 평가를 이용합니다.",
                "서비스의 화면 디자인, 공개 문제, 프로그램 등 회사가 만든 저작물의 권리는 회사에 있으며, 회사 허락 없이 복제·배포·판매할 수 없습니다.",
              ]}
            />
          </Section>

          <Section n="8" title="유료 멤버십">
            <List
              items={[
                <>
                  유료 멤버십의 가격·기능은{" "}
                  <Link href="/pricing" className="font-bold text-brand underline underline-offset-4">
                    멤버십 안내
                  </Link>
                  에, 결제·해지·환불 기준은{" "}
                  <Link href="/refund" className="font-bold text-brand underline underline-offset-4">
                    결제·환불 정책
                  </Link>
                  에 따릅니다.
                </>,
                "유료 결제는 회사가 서비스 화면으로 시작을 공지한 날부터 받으며, 그 전 오픈 베타 기간에는 모든 기능을 무료로 제공합니다.",
                "멤버십 안내에 '출시 예정'으로 표시한 기능은 출시되기 전까지 유료 멤버십 가격에 포함되지 않으며, 출시할 때 서비스 화면으로 알립니다.",
                "회사가 가격을 바꾸는 경우 30일 전에 알리며, 이미 결제한 이용 기간에는 바뀐 가격을 적용하지 않습니다.",
                "학교 라이선스는 회사와 학교가 따로 맺은 계약을 먼저 따릅니다.",
              ]}
            />
          </Section>

          <Section n="9" title="이용자가 해서는 안 되는 일">
            <List
              items={[
                "다른 사람의 계정·개인정보를 도용하거나 무단으로 수집하는 행위",
                "서비스를 비정상적인 방법으로 대량 호출하거나, 자동화 도구로 문항을 무단 수집하는 행위",
                "서비스 운영을 방해하거나 보안 장치를 우회하는 행위",
                "법령이나 공공질서에 어긋나는 내용을 평가에 넣어 배포하는 행위",
                "서비스를 회사 허락 없이 영리 목적으로 재판매하는 행위",
              ]}
            />
          </Section>

          <Section n="10" title="이용 제한">
            <p className="mt-3 text-ink/80">
              회사는 이용자가 제9조를 어기면 경고, 일시 정지, 이용 계약 해지 순으로 이용을 제한할 수 있습니다. 다만 법령
              위반이나 다른 이용자에게 큰 피해를 주는 경우에는 바로 이용을 정지할 수 있습니다. 회사는 제한 사유와 이의
              신청 방법을 이메일로 알리며, 회원은 알림을 받은 날부터 7일 안에 이의를 신청할 수 있습니다.
            </p>
          </Section>

          <Section n="11" title="서비스 중단">
            <List
              items={[
                "회사는 설비 점검·교체, 천재지변, 외부 서비스(클라우드·인증·AI 제공사) 장애 등으로 서비스를 일시 중단할 수 있으며, 미리 알릴 수 있는 경우 서비스 화면에 공지합니다.",
                "회사가 서비스를 종료하는 경우 30일 전에 알리고, 회원이 평가를 내려받을 수 있도록 안내하며, 유료 멤버십의 남은 기간은 결제·환불 정책에 따라 환불합니다.",
              ]}
            />
          </Section>

          <Section n="12" title="탈퇴와 데이터 처리">
            <List
              items={[
                `회원은 언제든 탈퇴할 수 있습니다. 교사 화면의 계정 메뉴(계정 관리)에서 계정을 삭제하거나, ${COMPANY.email} 로 요청하면 회사가 지체 없이 처리합니다.`,
                "탈퇴하면 회원의 평가·학생 응시 결과 등은 개인정보처리방침에 따라 지체 없이 파기하며, 법령상 보관 의무가 있는 결제 기록은 정해진 기간 동안 따로 보관합니다.",
                "학생 응시 기록은 학기가 끝나면 개인정보처리방침에 정한 대로 익명화합니다.",
              ]}
            />
          </Section>

          <Section n="13" title="손해배상과 책임의 한계">
            <List
              items={[
                "회사 또는 이용자가 이 약관을 어겨 상대방에게 손해를 입힌 경우 그 손해를 배상합니다.",
                "회사는 천재지변 등 불가항력, 이용자 책임으로 생긴 장애, 회원이 확인하지 않고 배포한 문항의 오류로 생긴 손해에 대해서는 책임지지 않습니다. 다만 회사의 고의 또는 중대한 과실이 있는 경우는 예외로 합니다.",
                "무료로 제공하는 기능에 대해서는 관련 법령에 특별한 규정이 없으면 회사가 책임지지 않습니다.",
              ]}
            />
          </Section>

          <Section n="14" title="개인정보 보호">
            <p className="mt-3 text-ink/80">
              회사는 이용자의 개인정보를{" "}
              <Link href="/privacy" className="font-bold text-brand underline underline-offset-4">
                개인정보처리방침
              </Link>
              에 따라 보호합니다.
            </p>
          </Section>

          <Section n="15" title="분쟁 해결">
            <OrderedList
              items={[
                "회사는 이용자의 의견이나 불만을 받으면 3영업일 안에 처리 결과나 일정을 알립니다.",
                "회사와 이용자 사이의 분쟁은 대한민국 법을 따르며, 소송이 필요한 경우 민사소송법에 따른 관할 법원에 제기합니다.",
              ]}
            />
            <Table
              head={["문의처", "내용"]}
              rows={[
                ["회사", `${COMPANY.name} · 대표 ${COMPANY.ceo}`],
                ["주소", COMPANY.address],
                ["연락처", `${COMPANY.phone} · ${COMPANY.email}`],
              ]}
            />
          </Section>

          <Section n="부칙" title="시행일">
            <p className="mt-3 text-ink/80">이 약관은 2026년 12월 30일부터 시행합니다.</p>
          </Section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
