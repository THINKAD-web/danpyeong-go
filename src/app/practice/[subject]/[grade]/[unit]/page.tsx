import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/page-meta";
import { CURRICULUM } from "@/lib/curriculum";
import { allPracticeParams, getUnitItems, subjectFromSlug } from "@/lib/practice-bank";
import PracticePlayer from "./PracticePlayer";

type Params = { subject: string; grade: string; unit: string };

// 모든 단원을 빌드 때 정적 페이지로 만든다 — 없는 조합은 404
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return allPracticeParams();
}

function resolve(p: Params) {
  const subject = subjectFromSlug(p.subject);
  const grade = Number(p.grade);
  const [term, order] = p.unit.split("-").map(Number);
  if (!subject) return null;
  const unit = CURRICULUM[subject][grade]?.find((u) => u.term === term && u.order === order);
  if (!unit) return null;
  return { subject, grade, unit };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const r = resolve(p);
  if (!r) return {};
  return {
    title: `${r.subject} ${r.grade}학년 ${r.unit.term}학기 ${r.unit.order}. ${r.unit.name} — 공개 문제 | 단평GO`,
    description: `${r.subject} ${r.grade}학년 「${r.unit.name}」 단원 문제를 풀고 바로 채점·해설을 확인해요.`,
    ...pageMeta(`/practice/${p.subject}/${p.grade}/${p.unit}`),
  };
}

export default async function PracticeUnitPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const r = resolve(p);
  if (!r) notFound();
  const items = getUnitItems(r.subject, r.grade, r.unit.term, r.unit.order);
  if (items.length === 0) notFound();
  return (
    <PracticePlayer
      unitKey={`${p.subject}/${p.grade}/${p.unit}`}
      title={r.unit.name}
      label={`${r.subject} ${r.grade}학년 ${r.unit.term}학기 ${r.unit.order}단원`}
      backHref="/practice"
      items={items}
    />
  );
}
