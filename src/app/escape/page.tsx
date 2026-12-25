import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import { ESCAPE_GAMES, isOpen, openLabel } from "@/lib/escape/games";
import { pageMeta } from "@/lib/page-meta";
import EventBanner from "./EventBanner";
import EscapeList, { type EscapeCard } from "./EscapeList";

export const metadata: Metadata = {
  title: "초등 방탈출 게임 | 단평GO",
  description: "초등 3~6학년 수학·국어·영어 문제를 풀며 단서를 모아 탈출하는 무료 방탈출 게임. 가입 없이 바로 시작해요.",
  ...pageMeta("/escape"),
};

// 공개일이 되면 새 배포 없이 열린다 (최대 1시간 뒤)
export const revalidate = 3600;

export default function EscapePage() {
  const cards: EscapeCard[] = ESCAPE_GAMES.map((g) => ({
    id: g.id,
    grade: g.grade,
    title: g.title,
    tagline: g.tagline,
    emoji: g.emoji,
    guide: g.guide.emoji,
    scene: g.scene,
    colors: g.colors,
    subjects: [...new Set(g.rooms.flatMap((r) => ("subject" in r ? [r.subject] : [])))].join("·"),
    openText: isOpen(g) ? null : openLabel(g.openAt!),
  }));
  return (
    <>
      <main className="mx-auto max-w-4xl px-4 pb-6 pt-5 sm:px-6 md:pt-10">
        <header className="mb-6">
          <p className="text-sm font-bold text-brand">가입·코드 없이 바로</p>
          <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">단평GO 탈출 작전</h1>
          <p className="mt-2 text-ink/70">문제를 풀어 단서를 모으고 마지막 문을 열어요. 할 때마다 문제가 바뀌어요. 기록은 이 기기에만 남아요.</p>
        </header>
        <EventBanner />
        <EscapeList cards={cards} preview={process.env.VERCEL_ENV === "preview"} />
      </main>
      <SiteFooter />
    </>
  );
}
