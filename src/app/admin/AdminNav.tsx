"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TeacherUserMenu } from "@/components/TeacherUserMenu";

const TABS = [
  ["/admin", "현황"],
  ["/admin/teachers", "교사"],
  ["/admin/events", "이벤트"],
  ["/admin/reports", "문제 신고"],
  ["/teacher/admin/units", "단원"],
] as const;

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="safe-top border-b border-ink/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 pt-3 sm:px-6">
        <Link href="/" className="font-display text-2xl font-bold text-brandink">단평<span className="text-coral">GO</span></Link>
        <span className="rounded-full bg-brand/10 px-3 py-0.5 text-xs font-bold text-brand">관리자</span>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/teacher" className="flex min-h-[44px] items-center text-sm text-ink/70 hover:text-ink">교사 화면</Link>
          <TeacherUserMenu />
        </div>
        <nav aria-label="관리자 메뉴" className="no-scrollbar flex w-full gap-1 overflow-x-auto">
          {TABS.map(([href, label]) => {
            const here = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
            return (
            <Link
              key={href}
              href={href}
              aria-current={here ? "page" : undefined}
              className={`flex min-h-[44px] shrink-0 items-center border-b-[3px] px-3 text-sm ${here ? "border-brand font-bold text-brand" : "border-transparent font-medium text-ink/70 hover:text-ink"}`}
            >
              {label}
            </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
