import type { Metadata } from "next";
import { SUBJECT_NAMES } from "@/lib/curriculum";
import { getPracticeIndex, SUBJECT_SLUG } from "@/lib/practice-bank";
import PracticeRecords, { type UnitMeta } from "./PracticeRecords";

export const metadata: Metadata = {
  title: "내 공부 기록 | 단평GO",
  description: "이 기기에서 푼 공개 문제의 단원별 점수와 공부한 날을 모아 봐요. 가입 없이 기기에만 저장돼요.",
  robots: { index: false },
};

// 정적 페이지 — 기록은 브라우저(localStorage)에서만 읽는다. 서버·DB 미사용.
export const dynamic = "force-static";

export default function PracticeRecordsPage() {
  const index = getPracticeIndex();
  const units: Record<string, UnitMeta> = {};
  const groups: { subject: string; grade: number; slug: string; total: number }[] = [];
  for (const subject of SUBJECT_NAMES) {
    for (const [g, list] of Object.entries(index[subject])) {
      const grade = Number(g);
      const slug = SUBJECT_SLUG[subject];
      groups.push({ subject, grade, slug, total: list.length });
      for (const u of list) {
        units[`${slug}/${grade}/${u.term}-${u.order}`] = { subject, grade, term: u.term, order: u.order, name: u.name };
      }
    }
  }
  return <PracticeRecords units={units} groups={groups} />;
}
