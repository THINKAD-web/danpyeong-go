import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { makeRng, shuffle } from "@/lib/escape/engine";
import { allPracticeParams, getUnitItems, PRACTICE_UNITS, SUBJECT_SLUG, subjectFromSlug } from "@/lib/practice-bank";
import { byLevel, type SheetItem } from "@/lib/print-sheet";
import { reviewRounds } from "@/lib/review";
import { REVIEW_GRADES, REVIEW_ROUNDS } from "@/lib/review-records";
import PrintSheet from "./PrintSheet";

type Params = { subject: string; grade: string; set: string };

// 단원과 총정리 회차를 빌드 때 정적 페이지로 만든다 — 없는 조합은 404
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  const units = allPracticeParams().map(({ subject, grade, unit }) => ({ subject, grade, set: unit }));
  const reviews = Object.values(SUBJECT_SLUG).flatMap((subject) => REVIEW_GRADES.flatMap((g) => Array.from({ length: REVIEW_ROUNDS }, (_, i) => ({ subject, grade: String(g), set: `review-${i + 1}` }))));
  return [...units, ...reviews];
}

function resolve({ subject: slug, grade: g, set }: Params): { head: string; title: string; review: boolean; subject: string; back: string; items: SheetItem[] } | null {
  const subject = subjectFromSlug(slug);
  const grade = Number(g);
  if (!subject) return null;
  const round = /^review-(\d)$/.exec(set)?.[1];
  if (round) {
    const items = reviewRounds(subject, grade)[Number(round) - 1];
    return items ? { head: `${grade}학년 ${subject}`, title: `총정리 ${round}회`, review: true, subject, back: `/review/${slug}/${grade}`, items } : null;
  }
  const [term, order] = set.split("-").map(Number);
  const unit = PRACTICE_UNITS[subject][grade]?.find((u) => u.term === term && u.order === order);
  const raw = getUnitItems(subject, grade, term, order);
  if (!unit || !raw.length) return null;
  // 보기 순서는 문항마다 정해져 있어 다시 인쇄해도 정답 번호가 같다
  const items = byLevel(raw).map((q) => ({ ...q, choices: shuffle([q.answer, ...q.distractors], makeRng([...`print-${q.id}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0)) }));
  return { head: `${grade}학년 ${term}학기 ${subject}`, title: `${order}. ${unit.name}`, review: false, subject, back: `/practice/${slug}/${grade}/${set}`, items };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolve(await params);
  // 문서 제목이 'PDF로 저장'할 때 파일 이름이 된다. 문제는 /practice·/review 와 같으므로 검색에는 넣지 않는다
  return r ? { title: `단평GO ${r.head} ${r.title}`, robots: { index: false } } : {};
}

export default async function PrintSetPage({ params }: { params: Promise<Params> }) {
  const r = resolve(await params);
  if (!r) notFound();
  return <PrintSheet {...r} />;
}
