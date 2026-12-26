"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRoutePath } from "@/lib/use-route-path";
import { AppIcon, type AppIconName } from "./AppIcons";

/**
 * 폰 폭(md 미만)에서만 보이는 앱 틀 — 상단 앱 바와 아래에 떠 있는 퀵메뉴(싱커드 플랫폼과 같은 알약 모양).
 * 데스크톱·태블릿의 퀵메뉴는 QuickSidebar 가 맡는다.
 * 문제 풀이(/practice/과목/…)·응시 중(/play/…) 화면은 집중을 위해 탭을 숨긴다.
 */
const TABS: { href: string; label: string; icon: AppIconName; emphasized?: boolean }[] = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/practice", label: "문제 풀기", icon: "book" },
  { href: "/play", label: "코드 응시", icon: "pencil", emphasized: true },
  { href: "/practice/records", label: "내 기록", icon: "chart" },
  { href: "/teacher", label: "선생님", icon: "person" },
];

// back 이 있으면 뒤로 가기 버튼이 붙는 하위 화면
const BARS: Record<string, { title: string; back?: string }> = {
  "/": { title: "" },
  "/practice": { title: "문제 풀기" },
  "/practice/records": { title: "내 기록" },
  "/daily": { title: "오늘의 5문제", back: "/" },
  "/review": { title: "지난 학년 총정리", back: "/" },
  "/print": { title: "인쇄용 학습지", back: "/" },
  "/escape": { title: "방탈출", back: "/" },
  "/play": { title: "코드로 응시" },
  "/demo": { title: "샘플 문항", back: "/" },
  "/pricing": { title: "멤버십", back: "/" },
  "/terms": { title: "이용약관", back: "/" },
  "/privacy": { title: "개인정보처리방침", back: "/" },
  "/refund": { title: "결제·환불 정책", back: "/pricing" },
};

/** 퀵메뉴(폰 하단·PC 왼쪽)를 보여 줄 화면 — 응시·문제 풀이·평가 편집처럼 집중할 화면은 뺀다 */
export function hasQuickMenu(pathname: string): boolean {
  return pathname in BARS || pathname === "/teacher" || pathname === "/teacher/help";
}

export function MobileAppBar() {
  const pathname = useRoutePath();
  const bar = BARS[pathname];
  if (!bar) return null;
  return (
    <div className="app-bar sticky top-0 z-30 border-b border-ink/10 bg-app safe-top md:hidden">
      <div className="flex h-14 items-center gap-1 px-4">
        {bar.back && (
          <Link href={bar.back} aria-label="뒤로 가기" className="app-press -ml-3 flex h-11 w-11 items-center justify-center rounded-full">
            <AppIcon name="back" />
          </Link>
        )}
        {pathname === "/" ? (
          <>
            <span className="font-display text-[1.7rem] font-bold text-brandink">
              단평<span className="text-coral">GO</span>
            </span>
            <Link href="/pricing" className="app-press ml-auto flex min-h-[44px] items-center">
              <span className="rounded-full bg-mint/20 px-3 py-1.5 text-xs font-bold text-green-800">오픈 베타 · 무료</span>
            </Link>
          </>
        ) : (
          <p className="text-lg font-bold">{bar.title}</p>
        )}
      </div>
    </div>
  );
}

export function MobileTabBar() {
  const pathname = useRoutePath();
  const [typing, setTyping] = useState(false);

  // 키보드가 올라오면 탭이 입력칸을 가리므로 잠시 숨긴다
  useEffect(() => {
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches("input, textarea, select");
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  if (!hasQuickMenu(pathname)) return null;
  const active = pathname.startsWith("/teacher") ? "/teacher" : pathname;

  return (
    <>
      {/* 떠 있는 메뉴에 본문 끝이 가리지 않도록 둔 여백 */}
      <div aria-hidden className="h-[calc(5rem+env(safe-area-inset-bottom))] md:hidden" />
      {/* 바깥은 터치가 통과하고 안쪽 알약만 눌린다 */}
      <nav
        aria-label="주요 메뉴"
        className={`safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden ${typing ? "hidden" : ""}`}
      >
        <ul className="quick-pill pointer-events-auto mx-auto mb-2 flex h-[3.75rem] w-[calc(100%-1.5rem)] max-w-md items-center rounded-full border border-white/70 px-1.5">
          {TABS.map((t) => {
            const on = active === t.href;
            return (
              <li key={t.href} className="flex h-full min-w-0 flex-1 items-center">
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={`app-press mx-0.5 flex h-[3.25rem] w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-tight ${
                    on ? "bg-brand/10 font-bold text-brand" : "font-medium text-ink/75"
                  }`}
                >
                  {t.emphasized ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white shadow-[0_3px_10px_rgba(61,90,241,0.35)]">
                      <AppIcon name={t.icon} className="h-[18px] w-[18px]" />
                    </span>
                  ) : (
                    <span className="flex h-7 items-center">
                      <AppIcon name={t.icon} className="h-[22px] w-[22px]" />
                    </span>
                  )}
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
