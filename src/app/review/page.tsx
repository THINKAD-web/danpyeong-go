import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/page-meta";
import { SUBJECT_SLUG } from "@/lib/practice-bank";
import ReviewHome from "./ReviewHome";

export const metadata: Metadata = {
  title: "지난 학년 총정리 — 새 학년 전에 20문제로 약한 단원 찾기 | 단평GO",
  description: "초등 3~6학년 수학·국어·영어 한 학년을 20문제로 돌아보고 다시 볼 단원을 찾아요. 가입 없이 무료로 풀고 바로 해설을 봐요.",
  ...pageMeta("/review"),
};

// 정적 데이터만 사용 — 빌드 때 HTML 로 굳어지고 DB 를 읽지도 쓰지도 않는다.
export const dynamic = "force-static";

export default function ReviewPage() {
  return (
    <>
      <main className="mx-auto max-w-2xl px-4 pb-10 pt-5 md:pt-10">
        <ReviewHome subjects={Object.entries(SUBJECT_SLUG).map(([name, slug]) => ({ name, slug }))} />
      </main>
      <SiteFooter />
    </>
  );
}
