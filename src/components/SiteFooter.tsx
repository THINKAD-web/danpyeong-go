import Link from "next/link";

// 공통 하단 — 운영사(주식회사 싱커드) 사업자 정보. 결제대행사 심사·전자상거래법 표시 의무 항목.
// 값 출처: 싱커드 홈페이지 푸터(tkad.co.kr)와 같은 표기
export const COMPANY = {
  name: "주식회사 싱커드 (THINKAD)",
  ceo: "이재한",
  bizNo: "319-86-00382",
  ecommerce: "2017-서울성동-0681",
  address: "서울특별시 성동구 뚝섬로17가길 48 성수에이원지식산업센터 1102호",
  phone: "02-515-2772",
  email: "mannote@tkad.co.kr",
  site: "https://company.tkad.co.kr",
} as const;

const BIZ_CHECK_URL = `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${COMPANY.bizNo.replace(/-/g, "")}`;

export default function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-white/60 px-6 py-10 text-sm text-ink/50">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-display text-lg font-bold text-brandink">
              단평<span className="text-coral">GO</span>
            </p>
            <p className="mt-1">초등 교사를 위한 AI 단원평가 도구</p>
          </div>
          <nav aria-label="정책 및 안내" className="flex flex-wrap gap-x-4 gap-y-2 font-bold text-ink/60">
            <Link href="/pricing" className="hover:text-brand">
              멤버십 안내
            </Link>
            <Link href="/terms" className="hover:text-brand">
              이용약관
            </Link>
            <Link href="/refund" className="hover:text-brand">
              결제·환불 정책
            </Link>
            <Link href="/privacy" className="text-ink/80 hover:text-brand">
              개인정보처리방침
            </Link>
            <Link href="/account-deletion" className="hover:text-brand">
              계정 삭제 안내
            </Link>
          </nav>
        </div>

        <address className="mt-6 space-y-1 border-t border-dashed border-ink/15 pt-5 text-xs not-italic leading-relaxed">
          <p>
            <a href={COMPANY.site} target="_blank" rel="noopener" className="font-bold text-ink/70 underline underline-offset-2 hover:text-brand">
              {COMPANY.name}
            </a>
            <span className="mx-2 text-ink/20">|</span>대표 {COMPANY.ceo}
            <span className="mx-2 text-ink/20">|</span>사업자등록번호 {COMPANY.bizNo}{" "}
            <a href={BIZ_CHECK_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand">
              사업자정보 확인
            </a>
          </p>
          <p>
            통신판매업신고 {COMPANY.ecommerce}
            <span className="mx-2 text-ink/20">|</span>
            {COMPANY.address}
          </p>
          <p>
            고객 문의{" "}
            <a href={`tel:${COMPANY.phone}`} className="hover:text-brand">
              {COMPANY.phone}
            </a>
            <span className="mx-2 text-ink/20">|</span>
            <a href={`mailto:${COMPANY.email}`} className="hover:text-brand">
              {COMPANY.email}
            </a>
          </p>
          <p className="pt-2">© 2026 THINKAD Co., Ltd. All rights reserved.</p>
        </address>
      </div>
    </footer>
  );
}
