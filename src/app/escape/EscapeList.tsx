"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Emoji3D } from "@/components/Emoji3D";
import { formatTime } from "@/lib/escape/engine";
import { readEscapeRecords, type EscapeRecord } from "@/lib/escape/records";
import type { EscapeScene } from "@/lib/escape/types";
import Backdrop from "./Backdrop";

export type EscapeCard = {
  id: string;
  grade: number;
  title: string;
  tagline: string;
  emoji: string;
  guide: string;
  scene: EscapeScene;
  colors: [string, string];
  subjects: string;
  /** null 이면 공개 중, 아니면 "1월 15일" */
  openText: string | null;
};

export default function EscapeList({ cards, preview }: { cards: EscapeCard[]; preview: boolean }) {
  const [records, setRecords] = useState<Record<string, EscapeRecord>>({});
  useEffect(() => setRecords(readEscapeRecords()), []);
  const grades = [...new Set(cards.map((c) => c.grade))];

  return (
    <div className="space-y-8">
      {grades.map((g) => (
        <section key={g} aria-labelledby={`grade-${g}`}>
          <h2 id={`grade-${g}`} className="text-xl font-bold">{g}학년</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {cards.filter((c) => c.grade === g).map((c) => {
              const r = records[c.id];
              const body = (
                <>
                  <span className="relative block h-44 overflow-hidden">
                    <Backdrop scene={c.scene} />
                    <Emoji3D e={c.emoji} className="absolute bottom-2 left-1/2 -ml-14 h-28 w-28 drop-shadow-2xl transition group-hover:scale-110" />
                    <Emoji3D e={c.guide} className="absolute bottom-1 right-3 h-16 w-16 drop-shadow-xl" />
                    {c.openText && (
                      <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-ink/85 py-1 pl-1.5 pr-3 text-sm font-bold">
                        <Emoji3D e="🔒" /> 커밍순
                      </span>
                    )}
                  </span>
                  <span className="block p-4">
                    <span className="block font-display text-2xl font-bold leading-tight">{c.title}</span>
                    <span className="mt-0.5 block font-bold text-white/90">{c.tagline}</span>
                    <span className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className={`flex min-h-[40px] items-center gap-1 rounded-full px-4 text-sm font-bold ${c.openText ? "bg-white/20" : "bg-sun text-ink"}`}>
                        {c.openText ? `${c.openText} 오픈!` : r ? <>{Array.from({ length: Math.min(3, r.stars) }, (_, i) => <Emoji3D key={i} e="⭐" className="h-5 w-5" />)} {formatTime(r.sec)} · 다시 도전</> : "탈출 시작!"}
                      </span>
                      <span className="text-xs text-white/85">{c.subjects} · 10~15분</span>
                    </span>
                    {c.openText && preview && <span className="mt-2 block text-sm font-bold underline">미리보기에서만: 먼저 해 보기</span>}
                  </span>
                </>
              );
              const cls = "group block h-full overflow-hidden rounded-3xl text-white shadow-[0_8px_24px_rgba(26,26,46,0.25)]";
              const style = { background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` };
              return (
                <li key={c.id}>
                  {c.openText && !preview ? (
                    <div className={cls} style={style}>{body}</div>
                  ) : (
                    <Link href={`/escape/${c.id}`} className={`${cls} app-press transition hover:-translate-y-1`} style={style}>{body}</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
