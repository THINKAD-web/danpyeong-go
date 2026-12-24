import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ESCAPE_GAMES, isOpen, openLabel } from "@/lib/escape/games";
import { poolsFor } from "@/lib/escape/pools";
import { pageMeta } from "@/lib/page-meta";
import { Emoji3D } from "@/components/Emoji3D";
import Backdrop from "../Backdrop";
import EscapePlayer from "./EscapePlayer";

type Params = { id: string };

export const dynamicParams = false;
// 공개일이 되면 새 배포 없이 열린다 (최대 1시간 뒤)
export const revalidate = 3600;

export function generateStaticParams(): Params[] {
  return ESCAPE_GAMES.map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const g = ESCAPE_GAMES.find((x) => x.id === id);
  if (!g) return {};
  return {
    title: `${g.title} — ${g.grade}학년 방탈출 | 단평GO`,
    description: `${g.tagline} 초등 ${g.grade}학년 문제를 풀며 단서를 모아 탈출하는 무료 방탈출 게임. 가입 없이 바로 할 수 있어요.`,
    ...pageMeta(`/escape/${g.id}`),
  };
}

export default async function EscapeGamePage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const game = ESCAPE_GAMES.find((g) => g.id === id);
  if (!game) notFound();
  // 배포 전 미리보기에서는 공개 예정 편도 해 볼 수 있다
  if (isOpen(game) || process.env.VERCEL_ENV === "preview") return <EscapePlayer game={game} pools={poolsFor(game)} />;
  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-4 text-center text-white" style={{ background: `linear-gradient(${game.colors[0]}, ${game.colors[1]})` }}>
      <div className="w-full max-w-md space-y-4">
        <div className="relative h-60 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/20">
          <Backdrop scene={game.scene} />
          <span className="escape-bob absolute bottom-3 left-1/2 -ml-[4.5rem]"><Emoji3D eager e={game.emoji} className="h-36 w-36 drop-shadow-2xl" /></span>
          <Emoji3D eager e="🔒" className="absolute right-4 top-4 h-14 w-14" />
        </div>
        <p className="font-bold text-sun">{game.grade}학년 방탈출 · 커밍순</p>
        <h1 className="font-display text-4xl font-bold">{game.title}</h1>
        <p className="text-lg font-bold">{game.tagline}</p>
        <p className="inline-block rounded-full bg-sun px-6 py-3 text-lg font-bold text-ink">{openLabel(game.openAt!)} 오픈!</p>
        <p><Link href="/escape" className="inline-flex min-h-[44px] items-center font-bold underline underline-offset-4">지금 할 수 있는 방탈출 보기</Link></p>
      </div>
    </main>
  );
}
