"use client";

import Link from "next/link";
import { useState } from "react";
import { Emoji3D } from "@/components/Emoji3D";
import { STAMP_CLEAR, STAMPS, stampOf } from "@/lib/practice-stamps";
import type { PracticeRecord } from "../practice-records";
import type { Group, UnitMeta } from "./PracticeRecords";

const groupKey = (g: { slug: string; grade: number }) => `${g.slug}/${g.grade}/`;

export default function StampBoard({ units, groups, records, streak, first }: {
  units: Record<string, UnitMeta>;
  groups: Group[];
  records: Record<string, PracticeRecord>;
  streak: number;
  /** 처음 펼칠 과목·학년 — 가장 최근에 푼 단원의 키 */
  first: string;
}) {
  const [key, setKey] = useState(() => groupKey(groups.find((g) => first.startsWith(groupKey(g))) ?? groups[0]));
  const group = groups.find((g) => groupKey(g) === key) ?? groups[0];
  const subjects = groups.filter((g, i) => groups.findIndex((x) => x.slug === g.slug) === i);
  const list = Object.entries(units).filter(([k]) => k.startsWith(key));
  const cleared = (g: Group) => Object.keys(units).filter((k) => k.startsWith(groupKey(g)) && (records[k]?.best ?? 0) >= STAMP_CLEAR).length;
  const mastered = groups.filter((g) => cleared(g) === g.total);
  const tab = (on: boolean) => `min-h-[44px] rounded-full border-2 px-4 text-sm font-bold ${on ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`;

  return (
    <section className="mt-8" aria-labelledby="stamp-title">
      <h2 id="stamp-title" className="font-display text-xl font-bold">단원 도장판</h2>
      {(streak >= 2 || mastered.length > 0) && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {streak >= 2 && <li className="flex items-center gap-1.5 rounded-full bg-sun/30 py-1.5 pl-2 pr-4 text-sm font-bold"><Emoji3D e="🔥" className="h-7 w-7" />연속 공부 {streak}일</li>}
          {mastered.map((g) => (
            <li key={groupKey(g)} className="flex items-center gap-1.5 rounded-full bg-mint/20 py-1.5 pl-2 pr-4 text-sm font-bold"><Emoji3D e="🏆" className="h-7 w-7" />{g.subject} {g.grade}학년 모두 정복</li>
          ))}
        </ul>
      )}
      <div className="card mt-3 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="과목">
          {subjects.map((g) => (
            <button key={g.slug} type="button" aria-pressed={g.slug === group.slug} className={tab(g.slug === group.slug)}
              onClick={() => setKey(groupKey(groups.find((x) => x.slug === g.slug && x.grade === group.grade) ?? g))}>
              {g.subject}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="학년">
          {groups.filter((g) => g.slug === group.slug).map((g) => (
            <button key={g.grade} type="button" aria-pressed={g.grade === group.grade} className={tab(g.grade === group.grade)} onClick={() => setKey(groupKey(g))}>
              {g.grade}학년
            </button>
          ))}
        </div>
        <p className="mt-4 font-bold" aria-live="polite">{group.subject} {group.grade}학년 <span className="text-brand">{cleared(group)}</span> / {group.total}단원 정복</p>
        {[1, 2].map((term) => {
          const cells = list.filter(([, u]) => u.term === term);
          return cells.length > 0 && (
            <div key={term} className="mt-4">
              <h3 className="text-sm font-bold text-ink/70">{term}학기</h3>
              <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {cells.map(([k, u]) => {
                  const s = STAMPS[stampOf(records[k]?.best)];
                  return (
                    <li key={k}>
                      <Link href={`/practice/${k}`} aria-label={`${u.order}단원 ${u.name}, ${s.emoji ? `${s.label}, 최고 ${records[k].best}점` : "아직 안 풀었어요"}`}
                        className={`app-press flex h-full flex-col items-center rounded-2xl border-2 px-1 py-2.5 text-center ${s.emoji ? "border-sun bg-sun/15" : "border-dashed border-ink/20"}`}>
                        {s.emoji ? <Emoji3D e={s.emoji} className="h-12 w-12" /> : <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-lg font-bold text-ink/60">{u.order}</span>}
                        <span className="mt-1.5 line-clamp-2 break-keep text-xs font-bold leading-snug">{u.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
          <li className="flex items-center gap-1"><Emoji3D e="🌱" />풀어 봤어요</li>
          <li className="flex items-center gap-1"><Emoji3D e="⭐" />{STAMP_CLEAR}점부터 정복</li>
          <li className="flex items-center gap-1"><Emoji3D e="🏆" />만점</li>
        </ul>
      </div>
    </section>
  );
}
