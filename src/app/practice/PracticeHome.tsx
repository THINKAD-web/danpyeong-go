"use client";

import Image from "next/image";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { SUBJECT_NAMES, type SubjectName } from "@/lib/curriculum";
import type { UnitSummary } from "@/lib/practice-types";
import { readPracticeRecords, type PracticeRecord } from "./practice-records";

// 과목 일러스트 — 젠스파크 생성 이미지(2026-12-22)
const SUBJECT_ART: Record<SubjectName, { src: string; alt: string; tagline: string }> = {
  수학: { src: "/images/subjects/math.jpg", alt: "삼각자·각도기·블록 등 수학 도구 일러스트", tagline: "계산·도형·측정" },
  국어: { src: "/images/subjects/korean.jpg", alt: "펼친 이야기책과 말풍선 일러스트", tagline: "읽기·쓰기·말하기" },
  영어: { src: "/images/subjects/english.jpg", alt: "지구본과 헤드폰, 단어 카드 일러스트", tagline: "표현·낱말·대화" },
};

export default function PracticeHome({
  index,
  total,
  slugs,
}: {
  index: Record<SubjectName, Record<number, UnitSummary[]>>;
  total: number;
  slugs: Record<SubjectName, string>;
}) {
  const [subject, setSubject] = useState<SubjectName>("수학");
  const [grade, setGrade] = useState(() => Math.min(...Object.keys(index["수학"]).map(Number)));
  const [records, setRecords] = useState<Record<string, PracticeRecord>>({});

  // 이 기기에서 푼 기록(최고 점수) — 서버에 저장하지 않는다
  useEffect(() => {
    setRecords(readPracticeRecords());
    // 앱 홈에서 과목을 눌러 들어온 경우(/practice?s=english) 그 과목을 먼저 보여 준다
    const slug = new URLSearchParams(window.location.search).get("s");
    const found = SUBJECT_NAMES.find((s) => slugs[s] === slug);
    if (found) {
      setSubject(found);
      setGrade(Math.min(...Object.keys(index[found]).map(Number)));
    }
  }, [index, slugs]);

  function changeSubject(next: SubjectName) {
    setSubject(next);
    const g = Object.keys(index[next]).map(Number);
    if (!g.includes(grade)) setGrade(Math.min(...g));
  }

  const units = index[subject][grade] ?? [];

  return (
    <>
    <main className="mx-auto max-w-3xl px-4 pb-5 sm:px-6 md:min-h-screen md:pb-0 md:pt-10">
      <header className="mb-6 hidden md:block">
        <p className="text-sm font-bold text-brand">가입·코드 없이 바로</p>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">공개 문제 풀어보기</h1>
        <p className="mt-2 text-sm text-ink/60">
          초등 3~6학년 단원별 문제 <b>{total.toLocaleString()}개</b>를 무료로 풀 수 있어요. 답을 고르면 바로
          채점되고 해설이 나와요. 푼 기록은 이 기기에만 남아요.
        </p>
        <Link
          href="/practice/records"
          className="card mt-4 inline-flex min-h-[44px] items-center gap-2 bg-white px-4 text-sm font-bold"
        >
          📒 내 공부 기록
          {Object.keys(records).length > 0 && (
            <span className="rounded-full bg-mint/40 px-2 py-0.5 text-xs text-ink/70">
              {Object.keys(records).length}단원 풀었어요
            </span>
          )}
        </Link>
      </header>

      {/* 폰: 과목은 한 줄 탭, 학년은 칩 — 스크롤해도 앱 바 아래에 붙어 있다 */}
      <h1 className="sr-only md:hidden">공개 문제 풀어보기</h1>
      <section aria-label="과목과 학년 고르기" className="app-picker sticky z-20 -mx-4 bg-app px-4 pb-3 pt-3 md:hidden">
        <div className="grid grid-cols-3 rounded-2xl bg-ink/[0.07] p-1">
          {SUBJECT_NAMES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => changeSubject(s)}
              aria-pressed={subject === s}
              className={`min-h-[44px] rounded-xl font-bold ${subject === s ? "bg-white text-brand shadow-sm" : "text-ink/60"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          {Object.keys(index[subject])
            .map(Number)
            .sort((a, b) => a - b)
            .map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                aria-pressed={grade === g}
                className={`app-press min-h-[44px] flex-1 rounded-full text-sm font-bold ${
                  grade === g ? "bg-ink text-white" : "bg-white text-ink/70"
                }`}
              >
                {g}학년
              </button>
            ))}
        </div>
      </section>

      <section className="card hidden space-y-5 p-5 sm:p-6 md:block">
        <div>
          <p className="text-sm font-bold text-ink/70">과목</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
            {SUBJECT_NAMES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => changeSubject(s)}
                aria-pressed={subject === s}
                className={`overflow-hidden rounded-xl border-2 text-center font-bold transition ${
                  subject === s ? "border-brand ring-2 ring-brand/30" : "border-ink/20 bg-white opacity-80 hover:border-brand hover:opacity-100"
                }`}
              >
                <Image
                  src={SUBJECT_ART[s].src}
                  alt={SUBJECT_ART[s].alt}
                  width={480}
                  height={480}
                  sizes="(max-width: 640px) 30vw, 220px"
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className={`block px-2 py-2 ${subject === s ? "bg-brand text-white" : "bg-white"}`}>
                  {s}
                  <span className={`block text-[11px] font-medium ${subject === s ? "text-white/80" : "text-ink/50"}`}>
                    {SUBJECT_ART[s].tagline}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-ink/70">학년</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.keys(index[subject])
              .map(Number)
              .sort((a, b) => a - b)
              .map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  aria-pressed={grade === g}
                  className={`min-h-[44px] min-w-[72px] rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
                    grade === g ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white hover:border-brand"
                  }`}
                >
                  {g}학년
                </button>
              ))}
          </div>
        </div>
      </section>

      {[1, 2].map((term) => {
        const list = units.filter((u) => u.term === term);
        if (list.length === 0)
          return units.length > 0 && <p key={term} className="mt-5 rounded-2xl bg-white p-4 text-center text-sm text-ink/70">{grade}학년 {term}학기 {subject} 문제는 준비하고 있어요.</p>;
        return (
          <section key={term} className="mt-5 md:mt-8">
            <h2 className="text-lg font-bold md:font-display md:text-xl">
              <span className="md:hidden">{term}학기</span>
              <span className="hidden md:inline">
              {subject} {grade}학년 {term}학기
              </span>
            </h2>
            <ul className="mt-2 divide-y divide-ink/10 overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,26,46,0.08)] md:hidden">
              {list.map((u) => {
                const key = `${slugs[subject]}/${grade}/${u.term}-${u.order}`;
                const rec = records[key];
                return (
                  <li key={key}>
                    <Link href={`/practice/${key}`} className="flex min-h-[68px] items-center gap-3 px-4 py-3 active:bg-brand/5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${
                          rec ? "bg-mint/20 text-green-800" : "bg-brand/10 text-brand"
                        }`}
                      >
                        {rec ? "✓" : u.order}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug">{u.name}</span>
                        <span className="block text-xs text-ink/60">{rec ? `최고 ${rec.best}점 · ${rec.tries}번 풀었어요` : `${u.total}문항`}</span>
                      </span>
                      <AppIcon name="next" className="h-4 w-4 shrink-0 text-ink/40" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <ul className="mt-3 hidden gap-3 sm:grid-cols-2 md:grid">
              {list.map((u) => {
                const key = `${slugs[subject]}/${grade}/${u.term}-${u.order}`;
                const rec = records[key];
                return (
                  <li key={key}>
                    <Link
                      href={`/practice/${key}`}
                      className="card flex h-full flex-col justify-between gap-2 p-4 transition hover:-translate-y-0.5"
                    >
                      <span className="font-bold leading-snug">
                        <span className="mr-1 text-brand">{u.order}.</span>
                        {u.name}
                      </span>
                      <span className="flex flex-wrap items-center gap-x-2 text-xs text-ink/50">
                        <span>{u.total}문항</span>
                        <span aria-hidden>·</span>
                        <span>
                          쉬움 {u.byLevel.E} / 보통 {u.byLevel.M} / 어려움 {u.byLevel.H}
                        </span>
                        {rec && (
                          <span className="ml-auto rounded-full bg-mint/40 px-2 py-0.5 font-bold text-ink/70">
                            최고 {rec.best}점
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <Link href={`/review/${slugs[subject]}/${grade}`} className="app-press mt-5 flex items-center gap-4 rounded-2xl bg-mint/20 p-4 md:mt-8">
        <Emoji3D e="🎒" className="h-14 w-14 drop-shadow" />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{grade}학년 {subject} 총정리</span>
          <span className="block text-sm text-ink/80">1·2학기 모든 단원을 20문제로 확인해요</span>
        </span>
        <AppIcon name="next" className="h-5 w-5" />
      </Link>

      <section className="card mt-10 hidden md:grid items-center gap-5 overflow-hidden border-2 border-brand/30 bg-brand/5 p-6 text-center sm:grid-cols-[180px_1fr] sm:text-left">
        <Image
          src="/images/scenes/teacher-calm.jpg"
          alt="교실 책상에서 노트북으로 여유 있게 일하는 선생님"
          width={900}
          height={900}
          sizes="180px"
          className="mx-auto h-36 w-36 rounded-xl border-2 border-ink object-cover sm:h-44 sm:w-44"
        />
        <div>
        <p className="font-display text-xl font-bold">선생님이신가요?</p>
        <p className="mt-2 text-sm text-ink/60">
          가입하면 우리 반 단원평가를 만들고, 학생 결과를 자동 채점·리포트로 받아볼 수 있어요.
        </p>
        <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row sm:justify-start">
          <Link href="/demo" className="card bg-white px-5 py-3 text-sm font-bold">
            샘플 문항 미리보기
          </Link>
          <Link href="/teacher" className="card bg-brand px-5 py-3 text-sm font-bold text-white">
            무료로 시작하기 →
          </Link>
        </div>
        </div>
      </section>
    </main>
    <div className="hidden md:block">
      <SiteFooter />
    </div>
    </>
  );
}
