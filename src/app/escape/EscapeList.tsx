"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatTime } from "@/lib/escape/engine";
import { readEscapeRecords, type EscapeRecord } from "@/lib/escape/records";

export type EscapeCard = {
  id: string;
  grade: number;
  title: string;
  tagline: string;
  emoji: string;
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
                  <span aria-hidden className={`text-6xl ${c.openText ? "opacity-50 grayscale" : ""}`}>{c.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-2xl font-bold leading-tight">{c.title}</span>
                    <span className="mt-0.5 block text-sm font-bold text-white/90">{c.tagline}</span>
                    <span className="mt-1 block text-xs text-white/80">{c.subjects} · 10~15분</span>
                    <span className={`mt-3 inline-block rounded-full px-4 py-1.5 text-sm font-bold ${c.openText ? "bg-white/20" : "bg-sun text-ink"}`}>
                      {c.openText ? `커밍순 · ${c.openText} 오픈` : r ? `${"⭐".repeat(Math.min(3, r.stars))} ${formatTime(r.sec)} · 다시 도전` : "탈출 시작"}
                    </span>
                    {c.openText && preview && <span className="mt-2 block text-sm font-bold underline">미리보기에서만: 먼저 해 보기</span>}
                  </span>
                </>
              );
              const cls = "flex h-full items-center gap-4 rounded-3xl p-5 text-white shadow-[0_6px_20px_rgba(26,26,46,0.2)]";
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
