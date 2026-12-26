"use client";

import Link from "next/link";
import { useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { REVIEW_GRADES, REVIEW_ROUNDS } from "@/lib/review-records";

type Unit = { term: number; order: number; name: string };
type Subject = { name: string; slug: string; grades: Record<string, Unit[]> };

const chip = (on: boolean) => `min-h-[48px] rounded-2xl border-2 font-bold ${on ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`;
const list = "mt-2 divide-y divide-ink/10 overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.08)]";

function Row({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} prefetch={false} className="flex min-h-[56px] items-center gap-3 px-4 py-3 active:bg-brand/5">
        <span className="min-w-0 flex-1 font-bold leading-snug">{children}</span>
        <AppIcon name="next" className="h-4 w-4 shrink-0 text-ink/40" />
      </Link>
    </li>
  );
}

export default function PrintHome({ subjects }: { subjects: Subject[] }) {
  const [grade, setGrade] = useState<number>(REVIEW_GRADES[0]);
  const [slug, setSlug] = useState(subjects[0].slug);
  const subject = subjects.find((s) => s.slug === slug)!;
  const units = subject.grades[grade] ?? [];
  const base = `/print/${slug}/${grade}`;

  return (
    <>
      <header className="flex items-center gap-4">
        <Emoji3D eager e="📋" className="h-16 w-16 drop-shadow-lg sm:h-20 sm:w-20" />
        <div>
          <p className="text-sm font-bold text-brand">가정·교실에서 종이로</p>
          <h1 className="font-display whitespace-nowrap text-[1.7rem] font-bold leading-tight sm:text-4xl">인쇄용 학습지</h1>
          <p className="mt-1 text-ink/70">정답과 해설도 함께 나와요.</p>
        </div>
      </header>

      <fieldset className="mt-6">
        <legend className="font-bold">학년</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {REVIEW_GRADES.map((g) => <button key={g} type="button" aria-pressed={g === grade} onClick={() => setGrade(g)} className={chip(g === grade)}>{g}학년</button>)}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="font-bold">과목</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {subjects.map((s) => <button key={s.slug} type="button" aria-pressed={s.slug === slug} onClick={() => setSlug(s.slug)} className={chip(s.slug === slug)}>{s.name}</button>)}
        </div>
      </fieldset>

      {[1, 2].map((term) => (
        <section key={term} className="mt-6">
          <h2 className="font-bold">{grade}학년 {term}학기 {subject.name}</h2>
          <ul className={list}>
            {units.filter((u) => u.term === term).map((u) => <Row key={u.order} href={`${base}/${term}-${u.order}`}>{u.order}. {u.name}</Row>)}
          </ul>
        </section>
      ))}
      <section className="mt-6">
        <h2 className="font-bold">{grade}학년 {subject.name} 총정리</h2>
        <p className="mt-1 text-sm text-ink/70">한 회에 1·2학기 모든 단원이 20문제로 나와요.</p>
        <ul className={list}>
          {Array.from({ length: REVIEW_ROUNDS }, (_, i) => <Row key={i} href={`${base}/review-${i + 1}`}>총정리 {i + 1}회</Row>)}
        </ul>
      </section>
    </>
  );
}
