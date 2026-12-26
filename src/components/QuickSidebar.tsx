"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRoutePath } from "@/lib/use-route-path";
import { AppIcon, type AppIconName } from "./AppIcons";
import { hasQuickMenu } from "./MobileShell";
import { COMPANY } from "./SiteFooter";

/**
 * 태블릿·PC(md 이상) 왼쪽 퀵메뉴 — 싱커드 플랫폼 사이드바와 같은 구성(묶음 메뉴 + 하단 바로가기 + 접기).
 * 처음에는 넓은 화면(lg)에서 펼치고 태블릿에서는 아이콘만 보인다. 접힌 상태에서 마우스를 올리면 본문을 밀지 않고 펼쳐진다.
 */
const SECTIONS: { title: string; items: { href: string; label: string; icon: AppIconName }[] }[] = [
  {
    title: "학생",
    items: [
      { href: "/daily", label: "오늘의 5문제", icon: "calendar" },
      { href: "/practice", label: "공개 문제 풀기", icon: "book" },
      { href: "/review", label: "지난 학년 총정리", icon: "clipboard" },
      { href: "/escape", label: "방탈출 게임", icon: "key" },
      { href: "/play", label: "코드로 응시", icon: "pencil" },
      { href: "/practice/records", label: "내 공부 기록", icon: "chart" },
    ],
  },
  {
    title: "선생님",
    items: [
      { href: "/teacher", label: "내 단원평가", icon: "clipboard" },
      { href: "/print", label: "인쇄용 학습지", icon: "print" },
      { href: "/demo", label: "샘플 문항 보기", icon: "eye" },
      { href: "/pricing", label: "멤버십", icon: "star" },
      { href: "/teacher/help", label: "도움말", icon: "help" },
    ],
  },
];

const PREF_KEY = "dpg-quick-menu-open-v1";

export function QuickSidebar() {
  const pathname = useRoutePath();
  // null = 고른 적 없음 → 화면 폭에 맡긴다
  const [open, setOpen] = useState<boolean | null>(null);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(PREF_KEY);
      if (v) setOpen(v === "1");
    } catch {
      // 저장소를 쓸 수 없으면 기본 폭으로 둔다
    }
  }, []);

  if (!hasQuickMenu(pathname)) return null;

  const width = open === null ? "w-16 lg:w-60" : open ? "w-60" : "w-16";
  const panelWidth = hover ? "w-60" : width;
  // 접혀 있을 때도 이름은 화면 낭독기에 남긴다
  const wide = hover || open === true;
  const label = wide ? "" : open === null ? "sr-only lg:not-sr-only" : "sr-only";
  const row = wide ? "justify-start px-3" : open === null ? "justify-center px-2 lg:justify-start lg:px-3" : "justify-center px-2";
  const pair = wide ? "grid-cols-2" : open === null ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1";

  function toggle() {
    const next = !(open ?? window.matchMedia("(min-width: 1024px)").matches);
    setOpen(next);
    setHover(false);
    try {
      window.localStorage.setItem(PREF_KEY, next ? "1" : "0");
    } catch {
      // 저장하지 못하면 다음에 기본 폭으로 열린다
    }
  }

  return (
    <aside
      className="quick-side fixed inset-y-0 left-0 z-30 hidden md:block print:hidden"
      data-open={open === null ? undefined : open ? "1" : "0"}
      aria-label="퀵메뉴"
    >
      <div
        className={`flex h-full flex-col overflow-y-auto overflow-x-hidden border-r border-ink/10 bg-white transition-[width] duration-200 ease-out motion-reduce:transition-none ${panelWidth} ${
          hover && open !== true ? `shadow-[8px_0_32px_rgba(26,26,46,0.10)] ${open === null ? "lg:shadow-none" : ""}` : ""
        }`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        <Link href="/" title="홈" aria-current={pathname === "/" ? "page" : undefined} className={`flex h-16 shrink-0 items-center font-display text-2xl font-bold text-brandink ${row} !px-4`}>
          <span className={label}>
            단평<span className="text-coral">GO</span>
          </span>
          <span aria-hidden className={wide ? "hidden" : open === null ? "lg:hidden" : ""}>
            <AppIcon name="home" />
          </span>
        </Link>

        <nav aria-label="바로 가기" className="flex-1 px-2 pb-3">
          {SECTIONS.map((s, i) => (
            <div key={s.title} className={i > 0 ? "mt-3 border-t border-ink/10 pt-3" : ""}>
              <p className="px-3 text-xs font-bold text-ink/60">
                <span className={`${label} block pb-1.5`}>{s.title}</span>
              </p>
              <ul className="space-y-0.5">
                {s.items.map((it) => {
                  const on = pathname === it.href;
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        title={it.label}
                        aria-current={on ? "page" : undefined}
                        className={`flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl text-sm transition-colors ${row} ${
                          on ? "bg-brand/10 font-bold text-brand" : "font-medium text-ink/75 hover:bg-ink/5 hover:text-ink"
                        }`}
                      >
                        <AppIcon name={it.icon} className="h-5 w-5 shrink-0" />
                        <span className={label}>{it.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-1.5 border-t border-ink/10 p-2">
          <div className={`grid gap-1.5 ${pair}`}>
            {(
              [
                [`tel:${COMPANY.phone}`, "전화 문의", "phone"],
                [`mailto:${COMPANY.email}?subject=${encodeURIComponent("[단평GO] 문의")}`, "메일 문의", "mail"],
              ] as [string, string, AppIconName][]
            ).map(([href, text, icon]) => (
              <a
                key={text}
                href={href}
                title={text}
                className="flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-ink/15 text-sm font-medium text-ink/80 transition-colors hover:bg-ink/5"
              >
                <AppIcon name={icon} className="h-4 w-4 shrink-0 text-brand" />
                <span className={label}>{text}</span>
              </a>
            ))}
          </div>
          <Link
            href="/teacher/test/new"
            title="단원평가 만들기"
            className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-brand text-sm font-bold text-white transition hover:brightness-95 ${row}`}
          >
            <AppIcon name="plus" className="h-5 w-5 shrink-0" />
            <span className={label}>단원평가 만들기</span>
          </Link>
        </div>

        <div className="border-t border-ink/10 p-2">
          <button
            type="button"
            onClick={toggle}
            className="flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl text-xs font-medium text-ink/60 transition-colors hover:bg-ink/5"
          >
            {open === null ? (
              <>
                <AppIcon name="next" className="h-4 w-4 lg:hidden" />
                <AppIcon name="back" className="hidden h-4 w-4 lg:block" />
                <span className="sr-only lg:hidden">메뉴 펼치기</span>
                <span className="hidden lg:inline">접기</span>
              </>
            ) : (
              <>
                <AppIcon name={open ? "back" : "next"} className="h-4 w-4" />
                <span className={open || hover ? "" : "sr-only"}>{open ? "접기" : "메뉴 펼쳐 두기"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
