"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { COMPANY } from "@/components/SiteFooter";
import {
  CHECKOUT_PLAN_PRO_MONTHLY,
  type CheckoutPlanId,
  PRO_MONTHLY_PRICE_KRW,
  getCheckoutPlanLabel,
} from "@/lib/checkout";

const won = (n: number) => `${n.toLocaleString()}원`;

type ConsentKey = "terms" | "refund" | "subscription" | "privacy";

const CONSENTS: {
  key: ConsentKey;
  label: ReactNode;
}[] = [
  {
    key: "terms",
    label: (
      <>
        <Link href="/terms" className="text-brand underline underline-offset-2" target="_blank">
          이용약관
        </Link>
        에 동의합니다 (필수)
      </>
    ),
  },
  {
    key: "refund",
    label: (
      <>
        <Link href="/refund" className="text-brand underline underline-offset-2" target="_blank">
          결제·환불 정책
        </Link>
        에 동의합니다 (필수)
      </>
    ),
  },
  {
    key: "subscription",
    label: (
      <>
        정기결제(자동결제)에 동의합니다 (필수) — 매월 같은 날 {won(PRO_MONTHLY_PRICE_KRW)}이 자동 결제되며
        언제든 해지할 수 있어요.
      </>
    ),
  },
  {
    key: "privacy",
    label: (
      <>
        <Link href="/privacy" className="text-brand underline underline-offset-2" target="_blank">
          개인정보 수집·이용
        </Link>
        에 동의합니다 (필수)
      </>
    ),
  },
];

const emptyConsents = (): Record<ConsentKey, boolean> => ({
  terms: false,
  refund: false,
  subscription: false,
  privacy: false,
});

export function CheckoutForm({ planId }: { planId: CheckoutPlanId }) {
  const [consents, setConsents] = useState(emptyConsents);
  const [showStubModal, setShowStubModal] = useState(false);

  const allChecked = useMemo(() => CONSENTS.every((c) => consents[c.key]), [consents]);

  const productName = getCheckoutPlanLabel(planId);

  function toggleAll(checked: boolean) {
    setConsents({
      terms: checked,
      refund: checked,
      subscription: checked,
      privacy: checked,
    });
  }

  function handlePay() {
    if (!allChecked) return;
    // TODO(kakaopay-pg): initiateCheckoutPayment(planId) — 현재는 스텁 모달만 표시
    setShowStubModal(true);
  }

  return (
    <>
      <div className="card space-y-6 p-6 md:p-8">
        <section aria-labelledby="order-summary">
          <h2 id="order-summary" className="font-display text-xl font-bold">
            주문 정보
          </h2>
          <dl className="mt-4 space-y-3 text-base text-ink/80">
            <div className="flex flex-col gap-1 border-b border-ink/10 pb-3 sm:flex-row sm:justify-between">
              <dt className="font-bold text-ink">상품명</dt>
              <dd>{productName}</dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-ink/10 pb-3 sm:flex-row sm:justify-between">
              <dt className="font-bold text-ink">이용 기간</dt>
              <dd className="text-left sm:max-w-md sm:text-right">
                결제일로부터 1개월, 매월 같은 날 자동 갱신 (언제든 해지)
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-ink/10 pb-3 sm:flex-row sm:justify-between">
              <dt className="font-bold text-ink">결제 금액</dt>
              <dd className="font-display text-lg font-bold text-brand">
                {won(PRO_MONTHLY_PRICE_KRW)} <span className="text-sm font-medium text-ink/50">(VAT 포함)</span>
              </dd>
            </div>
            <div>
              <dt className="font-bold text-ink">판매자 정보</dt>
              <dd className="mt-2 space-y-1 text-sm leading-relaxed text-ink/70">
                <p>{COMPANY.name}</p>
                <p>통신판매업신고 {COMPANY.ecommerce}</p>
                <p>
                  고객문의{" "}
                  <a href={`tel:${COMPANY.phone}`} className="text-brand underline">
                    {COMPANY.phone}
                  </a>
                  ,{" "}
                  <a href={`mailto:${COMPANY.email}`} className="text-brand underline">
                    {COMPANY.email}
                  </a>
                </p>
                <p className="text-ink/50">
                  대표 {COMPANY.ceo} · 사업자등록번호 {COMPANY.bizNo} · {COMPANY.address}
                </p>
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="consents">
          <h2 id="consents" className="font-display text-xl font-bold">
            약관 동의
          </h2>
          <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-brand/5 px-4 py-3 font-bold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[#3d5af1]"
              checked={allChecked}
              onChange={(e) => toggleAll(e.target.checked)}
            />
            전체 동의
          </label>
          <ul className="mt-3 space-y-2">
            {CONSENTS.map((c) => (
              <li key={c.key}>
                <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-ink/15 px-4 py-3 text-base leading-snug">
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-[#3d5af1]"
                    checked={consents[c.key]}
                    onChange={(e) => setConsents((prev) => ({ ...prev, [c.key]: e.target.checked }))}
                  />
                  <span>{c.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <button
          type="button"
          disabled={!allChecked}
          onClick={handlePay}
          className="w-full min-h-[48px] rounded-[14px] border-2 border-ink bg-brand px-4 py-3 text-base font-bold text-white transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/15 disabled:text-ink/40"
        >
          결제하기
        </button>

        <p className="text-center text-sm text-ink/50">
          <Link href="/pricing" className="text-brand underline underline-offset-2">
            ← 멤버십 안내로 돌아가기
          </Link>
        </p>
      </div>

      {showStubModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-stub-title"
        >
          <div className="card w-full max-w-md p-6">
            <h3 id="checkout-stub-title" className="font-display text-2xl font-bold">
              결제 연동 준비 중이에요
            </h3>
            <p className="mt-3 text-base leading-relaxed text-ink/70">
              오픈 베타 기간에는 모든 기능을 무료로 쓸 수 있어요.
            </p>
            <button
              type="button"
              onClick={() => setShowStubModal(false)}
              className="mt-6 w-full min-h-[44px] rounded-[14px] border-2 border-ink bg-white px-4 py-3 text-base font-bold"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </>
  );
}