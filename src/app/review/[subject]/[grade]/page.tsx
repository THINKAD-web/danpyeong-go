import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/page-meta";
import { SUBJECT_SLUG, subjectFromSlug } from "@/lib/practice-bank";
import { reviewRounds } from "@/lib/review";
import { REVIEW_GRADES } from "@/lib/review-records";
import ReviewPlayer from "./ReviewPlayer";

type Params = { subject: string; grade: string };

// 과목·학년을 빌드 때 정적 페이지로 만든다 — 없는 조합은 404
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return Object.values(SUBJECT_SLUG).flatMap((subject) => REVIEW_GRADES.map((g) => ({ subject, grade: String(g) })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { subject, grade } = await params;
  const name = subjectFromSlug(subject);
  if (!name) return {};
  return {
    title: `${grade}학년 ${name} 총정리 — 1·2학기 모든 단원 20문제 | 단평GO`,
    description: `초등 ${grade}학년 ${name} 1·2학기 모든 단원을 20문제로 확인하고 다시 볼 단원을 찾아요. 가입 없이 무료예요.`,
    ...pageMeta(`/review/${subject}/${grade}`),
  };
}

export default async function ReviewSubjectPage({ params }: { params: Promise<Params> }) {
  const { subject, grade } = await params;
  const name = subjectFromSlug(subject);
  if (!name) notFound();
  return (
    <>
      <main className="mx-auto max-w-2xl px-4 pb-10 md:pt-10">
        <ReviewPlayer setKey={`${subject}/${grade}`} grade={Number(grade)} subject={name} rounds={reviewRounds(name, Number(grade))} />
      </main>
      <SiteFooter />
    </>
  );
}
