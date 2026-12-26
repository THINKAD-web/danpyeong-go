import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import { SUBJECT_NAMES } from "@/lib/curriculum";
import { pageMeta } from "@/lib/page-meta";
import { getPracticeIndex, SUBJECT_SLUG } from "@/lib/practice-bank";
import PrintHome from "./PrintHome";

export const metadata: Metadata = {
  title: "인쇄용 학습지 — 초등 3~6학년 단원 문제 A4 출력 | 단평GO",
  description: "초등 3~6학년 수학·국어·영어 단원 문제와 총정리를 A4 학습지로 인쇄해요. 정답과 해설도 함께 나와요. 가입 없이 무료예요.",
  ...pageMeta("/print"),
};

// 정적 데이터만 사용 — 빌드 때 HTML 로 굳어지고 DB 를 읽지도 쓰지도 않는다.
export const dynamic = "force-static";

export default function PrintPage() {
  const index = getPracticeIndex();
  const subjects = SUBJECT_NAMES.map((name) => ({
    name,
    slug: SUBJECT_SLUG[name],
    grades: Object.fromEntries(Object.entries(index[name]).map(([g, units]) => [g, units.filter((u) => u.total > 0).map(({ term, order, name }) => ({ term, order, name }))])),
  }));
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-5 sm:px-6 md:pt-10">
        <PrintHome subjects={subjects} />
      </main>
      <SiteFooter />
    </>
  );
}
