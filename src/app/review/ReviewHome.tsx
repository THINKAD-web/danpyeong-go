"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/AppIcons";
import { Emoji3D } from "@/components/Emoji3D";
import { nextGrade, readReview, reviewId, REVIEW_GRADES, REVIEW_ROUNDS, REVIEW_SIZE, saveReviewGrade, type ReviewData } from "@/lib/review-records";

const ICON: Record<string, string> = { math: "🧩", korean: "📖", english: "🔤" };

export default function ReviewHome({ subjects }: { subjects: { name: string; slug: string }[] }) {
  const [data, setData] = useState<ReviewData | null>(null);
  useEffect(() => setData(readReview()), []);
  const grade = REVIEW_GRADES.find((g) => g === data?.grade);

  return (
    <>
      <header className="flex items-center gap-4">
        <Emoji3D eager e="🎒" className="h-16 w-16 drop-shadow-lg sm:h-20 sm:w-20" />
        <div>
          <p className="text-sm font-bold text-brand">새 학년이 되기 전에</p>
          <h1 className="font-display whitespace-nowrap text-[1.7rem] font-bold leading-tight sm:text-4xl">지난 학년 총정리</h1>
          <p className="mt-1 text-ink/70">{REVIEW_SIZE}문제로 다시 볼 단원을 찾아요.</p>
        </div>
      </header>

      <fieldset className="mt-6">
        <legend className="font-bold">어느 학년을 정리할까요?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {REVIEW_GRADES.map((g) => (
            <button key={g} type="button" aria-pressed={g === grade} onClick={() => setData(saveReviewGrade(g))} className={`min-h-[64px] rounded-2xl border-2 px-2 py-2 font-bold ${g === grade ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`}>
              {g}학년
              <span className={`block text-sm font-medium ${g === grade ? "" : "text-ink/70"}`}>{nextGrade(g)} 되기 전</span>
            </button>
          ))}
        </div>
      </fieldset>

      {grade && data && (
        <section className="mt-6" aria-labelledby="subjects">
          <h2 id="subjects" className="font-bold">{grade}학년 과목</h2>
          <ul className="mt-2 space-y-3">
            {subjects.map(({ name, slug }) => {
              const rounds = Array.from({ length: REVIEW_ROUNDS }, (_, i) => reviewId(`${slug}/${grade}`, i + 1));
              const done = rounds.filter((id) => data.done[id]).length;
              const doing = rounds.some((id) => data.picks[id]?.length);
              return (
                <li key={slug}>
                  <Link href={`/review/${slug}/${grade}`} className="app-press flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
                    <Emoji3D e={ICON[slug]} className="h-12 w-12" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-bold">{name}</span>
                      <span className="block text-sm text-ink/70">{doing ? "풀던 문제가 있어요" : done ? `${REVIEW_ROUNDS}회 중 ${done}회 풀었어요` : `${REVIEW_SIZE}문제씩 ${REVIEW_ROUNDS}회`}</span>
                    </span>
                    <AppIcon name="next" className="h-5 w-5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="mt-5 text-center text-sm text-ink/70">가입하지 않아도 돼요. 기록은 이 기기에만 남아요.</p>
    </>
  );
}
