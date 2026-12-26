import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import { DAILY_GRADES, dailySet } from "@/lib/daily";
import { DAILY_BACK } from "@/lib/daily-records";
import { kstDays } from "@/lib/kst";
import { pageMeta } from "@/lib/page-meta";
import DailyPlayer from "./DailyPlayer";

export const metadata: Metadata = {
  title: "오늘의 5문제 — 초등 3~6학년 하루 5분 공부 | 단평GO",
  description: "학년만 고르면 매일 새로운 문제 5개가 나와요. 가입 없이 풀고 바로 해설을 보고, 이어서 공부한 날을 도장으로 모아요.",
  ...pageMeta("/daily"),
};

// 한국 시간 자정에 문제가 바뀌므로 요청할 때마다 오늘 날짜로 고른다 (DB 는 쓰지 않는다)
export const dynamic = "force-dynamic";

export default function DailyPage() {
  const days = kstDays(DAILY_BACK + 1); // 지난 7일과 오늘
  return (
    <>
      <main className="mx-auto max-w-2xl px-4 pb-10 pt-5 md:pt-10">
        <DailyPlayer day={days[DAILY_BACK]} sets={Object.fromEntries(days.map((d) => [d, Object.fromEntries(DAILY_GRADES.map((g) => [g, dailySet(g, d)]))]))} />
      </main>
      <SiteFooter />
    </>
  );
}
