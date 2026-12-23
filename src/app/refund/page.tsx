import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter, { COMPANY } from "@/components/SiteFooter";
import { List, OrderedList, Section, Table } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "결제·환불 정책 — 단평GO",
  description: "단평GO 유료 멤버십의 결제, 해지, 청약철회와 환불 기준, 신청 방법을 안내합니다.",
};

const PRO_MONTH = 4900;
const PRO_YEAR = 39000;
const won = (n: number) => `${n.toLocaleString()}원`;

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-16">
        <nav className="mb-10 hidden md:flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-bold text-brandink">
            단평<span className="text-coral">GO</span>
          </Link>
          <Link href="/pricing" className="text-sm font-bold text-brand">
            ← 멤버십 안내
          </Link>
        </nav>

        <header className="card p-6">
          <h1 className="font-display text-4xl font-bold">결제·환불 정책</h1>
          <p className="mt-3 inline-block rounded-full border-2 border-ink bg-sun/30 px-3 py-1 text-sm font-bold">
            공고일 · 2026년 12월 23일 · 유료 멤버십 결제 시작일부터 적용
          </p>
          <p className="mt-4 text-ink/70">
            {COMPANY.name}(이하 &ldquo;회사&rdquo;)는 단평GO(이하 &ldquo;서비스&rdquo;)의 유료 멤버십 결제와 환불을
            「전자상거래 등에서의 소비자보호에 관한 법률」 등 관련 법령에 따라 다음과 같이 운영합니다.
          </p>
        </header>

        <div className="mt-10 space-y-10">
          <Section n="1" title="적용 대상">
            <List
              items={[
                `Pro 월 멤버십(${won(PRO_MONTH)}/월)과 Pro 연 멤버십(${won(PRO_YEAR)}/년)에 적용합니다. 가격은 부가가치세 포함입니다.`,
                "학교 라이선스는 계약서에 따로 정한 조건을 먼저 따르고, 정하지 않은 내용은 이 정책을 따릅니다.",
                "학생 응시, 공개 문제 풀기, 내 공부 기록 등 무료 기능에는 결제가 없습니다.",
              ]}
            />
          </Section>

          <Section n="2" title="결제와 이용 기간">
            <Table
              head={["구분", "결제 방식", "이용 기간"]}
              rows={[
                ["월 멤버십", "첫 결제 후 매월 같은 날 자동 결제", "결제일부터 1개월"],
                ["연 멤버십", "1회 결제 (자동 갱신 없음)", "결제일부터 365일"],
              ]}
            />
            <List
              items={[
                "결제는 신용·체크카드와 간편결제로 할 수 있습니다.",
                "결제가 끝나면 바로 Pro 기능이 열립니다.",
                "월 멤버십의 자동 결제 전 안내, 연 멤버십의 만료 전 안내, 결제 내역 확인 방법은 유료 결제를 시작할 때 서비스 화면으로 공지합니다.",
              ]}
            />
          </Section>

          <Section n="3" title="해지">
            <List
              items={[
                "월 멤버십은 언제든 해지할 수 있으며, 제8조의 이메일·전화로도 해지를 요청할 수 있습니다. 해지하면 다음 결제일부터 결제되지 않고, 이미 결제한 기간이 끝날 때까지 Pro 기능을 쓸 수 있습니다.",
                "연 멤버십은 자동으로 다시 결제되지 않으므로 따로 해지할 필요가 없습니다. 남은 기간의 환불은 제5조를 따릅니다.",
                "Free로 바뀌어도 만든 평가·문항·결과는 지우지 않습니다. 새 평가 저장과 AI 문항 생성에는 Free 기준(최근 5개 저장, 월 8회 생성)이 다시 적용됩니다.",
              ]}
            />
          </Section>

          <Section n="4" title="청약철회 (결제 후 7일 이내)">
            <List
              items={[
                "결제일부터 7일 이내이고 Pro 기능을 한 번도 쓰지 않았다면 결제 금액 전액을 환불합니다.",
                "Pro 기능을 쓴 것으로 보는 경우: Free 한도(월 8회)를 넘는 AI 문항 생성, 6번째 이후 평가 저장 등 Pro에만 있는 한도나 기능을 쓴 경우.",
                "Pro 기능을 이미 쓴 경우에는 디지털 콘텐츠 특성상 청약철회가 제한되며, 이 경우에도 제5조의 기준에 따라 남은 기간을 환불합니다.",
              ]}
            />
          </Section>

          <Section n="5" title="7일이 지났거나 이용한 뒤의 환불">
            <Table
              head={["구분", "환불 기준"]}
              rows={[
                ["월 멤버십", "이미 결제한 달은 환불하지 않고, 해지하면 다음 달부터 결제되지 않습니다."],
                [
                  "연 멤버십",
                  `결제 금액 − (이용한 개월 수 × ${won(PRO_MONTH)}) 을 환불합니다. 이용을 시작한 달은 1개월로 계산하며, 남는 금액이 없으면 환불하지 않습니다. 별도 위약금은 없습니다.`,
                ],
              ]}
            />
            <p className="mt-3 text-sm text-ink/60">
              예) 연 멤버십 {won(PRO_YEAR)} 결제 후 3개월째에 환불을 신청하면 {won(PRO_YEAR)} − (3 × {won(PRO_MONTH)}) ={" "}
              <b>{won(PRO_YEAR - 3 * PRO_MONTH)}</b>을 환불합니다.
            </p>
          </Section>

          <Section n="6" title="회사 사정으로 이용하지 못한 경우">
            <List
              items={[
                "회사 책임으로 서비스를 연속 24시간 이상 쓰지 못했다면, 쓰지 못한 기간만큼 이용 기간을 늘리거나 그 기간에 해당하는 금액을 일할 계산해 환불합니다.",
                "회사가 서비스를 종료하는 경우 30일 전에 알리고, 남은 이용 기간에 해당하는 금액을 일할 계산해 환불합니다.",
                "결제가 잘못 두 번 이뤄졌거나 금액이 잘못 청구된 경우 확인 즉시 전액 돌려드립니다.",
              ]}
            />
          </Section>

          <Section n="7" title="결제 실패">
            <List
              items={[
                "월 멤버십 자동 결제가 실패하면 회원에게 알리고 3일 뒤 한 번 더 결제를 시도합니다.",
                "다시 실패하면 Free로 바뀌며, 데이터는 지우지 않습니다. 언제든 다시 결제해 Pro로 돌아올 수 있습니다.",
              ]}
            />
          </Section>

          <Section n="8" title="환불 신청과 처리 기간">
            <OrderedList
              items={[
                <>
                  가입한 이메일로{" "}
                  <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent("[단평GO] 환불 신청")}`} className="font-bold text-brand underline underline-offset-4">
                    {COMPANY.email}
                  </a>{" "}
                  에 결제일·멤버십 종류·환불 사유를 보내 주세요. 전화({COMPANY.phone})로도 접수할 수 있습니다.
                </>,
                "회사는 접수일부터 3영업일 안에 환불 여부와 금액을 알려 드립니다.",
                "환불이 확정되면 결제한 수단으로 취소합니다. 카드 취소가 반영되기까지는 카드사에 따라 3~7영업일이 걸릴 수 있습니다.",
                "결제 수단으로 취소할 수 없는 경우에는 본인 명의 계좌로 돌려드리며, 이때 필요한 정보는 따로 안내합니다.",
              ]}
            />
          </Section>

          <Section n="9" title="미성년자의 결제">
            <p className="mt-3 text-ink/80">
              멤버십은 교사를 위한 상품입니다. 미성년자가 법정대리인의 동의 없이 결제한 경우 본인 또는 법정대리인은 결제를
              취소할 수 있습니다.
            </p>
          </Section>

          <Section n="10" title="문의와 분쟁 해결">
            <Table
              head={["구분", "내용"]}
              rows={[
                ["상호", COMPANY.name],
                ["대표", COMPANY.ceo],
                ["사업자등록번호", COMPANY.bizNo],
                ["통신판매업신고", COMPANY.ecommerce],
                ["주소", COMPANY.address],
                ["연락처", `${COMPANY.phone} · ${COMPANY.email}`],
              ]}
            />
            <p className="mt-4 text-ink/80">
              회사와 해결되지 않은 분쟁은 한국소비자원(국번 없이 1372, www.kca.go.kr) 또는 전자거래분쟁조정위원회
              (www.ecmc.or.kr)에 조정을 신청할 수 있습니다.
            </p>
          </Section>

          <Section n="11" title="정책의 변경">
            <p className="mt-3 text-ink/80">
              이 정책을 바꾸는 경우 적용일 7일 전부터(이용자에게 불리한 변경은 30일 전부터) 서비스 화면과 이메일로 알립니다.
              바뀐 정책은 적용일 이후 결제분부터 적용합니다.
            </p>
          </Section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

