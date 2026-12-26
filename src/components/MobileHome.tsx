"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { readPracticeHistory, type PracticeHistoryEntry } from "@/app/practice/practice-records";
import { AppIcon } from "./AppIcons";
import { Emoji3D } from "./Emoji3D";
import { InstallBanner } from "./InstallBanner";

const SUBJECTS = [
  { slug: "math", name: "수학", grades: "3~6학년", img: "/images/subjects/math.jpg" },
  { slug: "korean", name: "국어", grades: "3~6학년", img: "/images/subjects/korean.jpg" },
  { slug: "english", name: "영어", grades: "3~6학년", img: "/images/subjects/english.jpg" },
];

const MENU = [
  { href: "/print", label: "인쇄용 학습지", note: "A4 · 정답지 포함" },
  { href: "/demo", label: "샘플 문항 보기", note: "가입 없이" },
  { href: "/pricing", label: "멤버십 안내", note: "베타 기간 무료" },
];

/** 폰에서 여는 첫 화면 — 소개 페이지 대신 바로 할 일을 고르는 앱 홈. steps 는 page.tsx 가 소개 문구를 그대로 넘긴다. */
export default function MobileHome({
  total,
  unitNames,
  steps,
}: {
  total: number;
  unitNames: Record<string, string>;
  steps: { title: string; desc: string; preview: ReactNode }[];
}) {
  const [last, setLast] = useState<PracticeHistoryEntry | null>(null);
  useEffect(() => {
    setLast([...readPracticeHistory()].reverse().find((h) => unitNames[h.k] && !h.r) ?? null);
  }, [unitNames]);

  return (
    <main className="space-y-8 px-4 pb-8 pt-5 md:hidden">
      <div className="space-y-4">
        <InstallBanner />
        <h1 className="font-display text-[2rem] font-bold leading-tight">
          초등 단원평가,
          <br />
          무엇부터 할까요?
        </h1>

        <Link href="/play" className="card flex items-center gap-4 bg-coral p-5 text-ink">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white">
            <AppIcon name="pencil" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">코드로 응시하기</span>
            <span className="block text-sm">선생님께 받은 6자리 코드</span>
          </span>
          <AppIcon name="next" className="h-5 w-5" />
        </Link>
        <Link href="/teacher" className="card flex items-center gap-4 bg-brand p-5 text-white">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand">
            <AppIcon name="person" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">선생님, 평가 만들기</span>
            <span className="block text-sm">AI 초안부터 자동 채점까지</span>
          </span>
          <AppIcon name="next" className="h-5 w-5" />
        </Link>
      </div>

      <Link href="/daily" className="app-press flex items-center gap-4 rounded-2xl bg-sun/30 p-4">
        <Emoji3D e="📅" className="h-16 w-16 drop-shadow" />
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">오늘의 5문제</span>
          <span className="block text-sm text-ink/80">하루 5분, 매일 새로운 문제예요</span>
        </span>
        <AppIcon name="next" className="h-5 w-5" />
      </Link>

      {last && (
        <section>
          <h2 className="text-lg font-bold">이어서 풀기</h2>
          <Link
            href={`/practice/${last.k}`}
            className="app-press mt-3 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(26,26,46,0.08)]"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{unitNames[last.k]}</span>
              <span className="block text-sm text-ink/60">지난번 {last.s}점</span>
            </span>
            <span className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-sm font-bold text-brand">한 번 더</span>
          </Link>
        </section>
      )}

      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">가입 없이 바로 풀기</h2>
          <span className="text-sm text-ink/60">{total.toLocaleString()}문항 무료</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {SUBJECTS.map((s) => (
            <Link
              key={s.slug}
              href={`/practice?s=${s.slug}`}
              className="app-press overflow-hidden rounded-2xl bg-white text-center shadow-[0_2px_12px_rgba(26,26,46,0.08)]"
            >
              <Image src={s.img} alt="" width={480} height={480} sizes="33vw" className="aspect-square w-full object-cover" />
              <span className="block py-2.5">
                <span className="block font-bold">{s.name}</span>
                <span className="block text-xs text-ink/60">{s.grades}</span>
              </span>
            </Link>
          ))}
        </div>
        <Link href="/review" className="app-press mt-3 flex items-center gap-4 rounded-2xl bg-mint/20 p-4">
          <Emoji3D e="🎒" className="h-16 w-16 drop-shadow" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">지난 학년 총정리</span>
            <span className="block text-sm text-ink/80">새 학년 전에 20문제로 약한 단원 찾기</span>
          </span>
          <AppIcon name="next" className="h-5 w-5" />
        </Link>
      </section>

      <Link
        href="/escape"
        className="app-press flex items-center gap-4 rounded-2xl bg-gradient-to-br from-indigo-900 to-slate-900 p-5 text-white shadow-[0_6px_20px_rgba(26,26,46,0.25)]"
      >
        <Emoji3D e="🗝️" className="h-20 w-20 drop-shadow-lg" />
        <span className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-sun px-2.5 py-0.5 text-xs font-bold text-ink">NEW</span>
          <span className="mt-1 block text-lg font-bold">학년별 방탈출 게임</span>
          <span className="block text-sm text-white/85">문제를 풀어 단서를 모아 봐요</span>
        </span>
        <AppIcon name="next" className="h-5 w-5" />
      </Link>

      <section>
        <h2 className="text-lg font-bold">선생님은 이렇게 써요</h2>
        <ul className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3" style={{ scrollPaddingInline: "1rem" }}>
          {steps.map((s) => (
            <li
              key={s.title}
              className="flex w-[82%] shrink-0 snap-start flex-col rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(26,26,46,0.08)]"
            >
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">{s.desc}</p>
              <div className="mt-4">{s.preview}</div>
            </li>
          ))}
        </ul>
      </section>

      <ul className="divide-y divide-ink/10 rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
        {MENU.map((m) => (
          <li key={m.href}>
            <Link href={m.href} className="app-press flex min-h-[56px] items-center gap-2 px-4">
              <span className="flex-1 font-bold">{m.label}</span>
              <span className="text-sm text-ink/60">{m.note}</span>
              <AppIcon name="next" className="h-4 w-4 text-ink/40" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
