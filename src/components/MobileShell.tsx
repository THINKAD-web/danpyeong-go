"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon, type AppIconName } from "./AppIcons";

/**
 * 폰 폭(md 미만)에서만 보이는 앱 틀 — 상단 앱 바와 하단 탭.
 * 데스크톱·태블릿에서는 아무것도 그리지 않고, 각 페이지의 기존 상단 내비게이션을 그대로 쓴다.
 * 문제 풀이(/practice/과목/…)·응시 중(/play/…) 화면은 집중을 위해 탭을 숨긴다.
 */
const TABS: { href: string; label: string; icon: AppIconName }[] = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/practice", label: "문제 풀기", icon: "book" },
  { href: "/play", label: "코드 응시", icon: "pencil" },
  { href: "/practice/records", label: "내 기록", icon: "chart" },
  { href: "/teacher", label: "선생님", icon: "person" },
];

// back 이 있으면 뒤로 가기 버튼이 붙는 하위 화면
const BARS: Record<string, { title: string; back?: string }> = {
  "/": { title: "" },
  "/practice": { title: "문제 풀기" },
  "/practice/records": { title: "내 기록" },
  "/play": { title: "코드로 응시" },
  "/demo": { title: "샘플 문항", back: "/" },
  "/pricing": { title: "멤버십", back: "/" },
  "/terms": { title: "이용약관", back: "/" },
  "/privacy": { title: "개인정보처리방침", back: "/" },
  "/refund": { title: "결제·환불 정책", back: "/pricing" },
};

export function MobileAppBar() {
  const pathname = usePathname();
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
  const pathname = usePathname();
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

  if (!(pathname in BARS) && pathname !== "/teacher" && pathname !== "/teacher/help") return null;
  const active = pathname.startsWith("/teacher") ? "/teacher" : pathname;

  return (
    <>
      {/* 고정 탭에 본문 끝이 가리지 않도록 같은 높이의 여백 */}
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label="주요 메뉴"
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white safe-bottom md:hidden ${typing ? "hidden" : ""}`}
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
          {TABS.map((t) => {
            const on = active === t.href;
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={`app-press flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                    on ? "text-brand" : "text-ink/60"
                  }`}
                >
                  <span className={`flex h-8 w-14 items-center justify-center rounded-full ${on ? "bg-brand/10" : ""}`}>
                    <AppIcon name={t.icon} />
                  </span>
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
