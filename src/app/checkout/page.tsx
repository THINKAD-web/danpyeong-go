import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/page-meta";
import {
  CHECKOUT_PLAN_PRO_MONTHLY,
  isValidCheckoutPlanParam,
  resolveCheckoutPlan,
} from "@/lib/checkout";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = {
  title: "결제 — 단평GO Pro 월 멤버십",
  description: "단평GO Pro 월 멤버십 주문 확인 및 결제 동의 화면입니다.",
  ...pageMeta("/checkout"),
};

type PageProps = {
  searchParams: Promise<{ plan?: string }>;
};

export default async function CheckoutPage({ searchParams }: PageProps) {
  const { plan } = await searchParams;

  if (plan && !isValidCheckoutPlanParam(plan)) {
    redirect(`/checkout?plan=${CHECKOUT_PLAN_PRO_MONTHLY}`);
  }

  const planId = resolveCheckoutPlan(plan);

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-lg px-4 py-6 md:px-6 md:py-12">
        <header className="mb-8 text-center">
          <Link href="/" className="font-display text-2xl font-bold text-brandink">
            단평<span className="text-coral">GO</span>
          </Link>
          <h1 className="font-display mt-4 text-3xl font-bold">주문 / 결제</h1>
          <p className="mt-2 text-base text-ink/60">Pro 월 멤버십 결제 전 내용을 확인해 주세요.</p>
        </header>
        <CheckoutForm planId={planId} />
      </main>
      <SiteFooter />
    </div>
  );
}