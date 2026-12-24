import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { getPracticeIndex, practiceTotal, SUBJECT_SLUG } from "@/lib/practice-bank";
import PracticeHome from "./PracticeHome";

export const metadata: Metadata = {
  title: "공개 문제 바로 풀기 | 단평GO",
  description: "선생님 코드 없이 초등 3~6학년 수학·국어·영어 단원별 문제를 풀고 바로 채점·해설을 확인해요.",
  ...pageMeta("/practice"),
};

// 정적 데이터만 사용 — 빌드 때 HTML 로 굳어지고 DB 를 읽지도 쓰지도 않는다.
export const dynamic = "force-static";

export default function PracticePage() {
  const index = getPracticeIndex();
  return <PracticeHome index={index} total={practiceTotal(index)} slugs={SUBJECT_SLUG} />;
}
