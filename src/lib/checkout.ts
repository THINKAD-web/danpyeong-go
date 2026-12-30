/** KakaoPay 심사용 체크아웃 — 결제 가능 플랜 ID (가격은 pricing/refund 페이지와 동일한 4,900원) */
export const CHECKOUT_PLAN_PRO_MONTHLY = "pro-monthly" as const;

export type CheckoutPlanId = typeof CHECKOUT_PLAN_PRO_MONTHLY;

/** /pricing, /refund 와 동일 (docs/PHASE2-5_지시서.md 2-A-1) */
export const PRO_MONTHLY_PRICE_KRW = 4900;

const PLAN_LABELS: Record<CheckoutPlanId, string> = {
  [CHECKOUT_PLAN_PRO_MONTHLY]: "단평GO Pro 월 멤버십",
};

export function resolveCheckoutPlan(plan: string | undefined | null): CheckoutPlanId {
  if (plan === CHECKOUT_PLAN_PRO_MONTHLY) return CHECKOUT_PLAN_PRO_MONTHLY;
  return CHECKOUT_PLAN_PRO_MONTHLY;
}

export function isValidCheckoutPlanParam(plan: string | undefined | null): boolean {
  return plan === CHECKOUT_PLAN_PRO_MONTHLY || plan == null || plan === "";
}

export function getCheckoutPlanLabel(planId: CheckoutPlanId): string {
  return PLAN_LABELS[planId];
}

/**
 * TODO(kakaopay-pg): 실제 PG 연동 시 이 함수에서 결제 세션 생성 API를 호출한다.
 * 현재는 UI 심사용 스텁이며 호출하지 않는다.
 */
export async function initiateCheckoutPayment(_planId: CheckoutPlanId): Promise<void> {
  // await fetch('/api/checkout/session', { method: 'POST', body: JSON.stringify({ planId }) });
  throw new Error("PG integration not implemented");
}