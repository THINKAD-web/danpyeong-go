import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/page-meta";
import FaceReader from "./FaceReader";

export const metadata: Metadata = {
  title: "재미로 보는 공부 관상 | 단평GO",
  description: "사진을 고르면 나와 어울리는 공부 캐릭터와 응원을 알려 줘요. 사진은 기기 밖으로 나가지 않아요.",
  ...pageMeta("/face"),
};

export default function FacePage() {
  return (
    <>
      <main className="mx-auto max-w-lg px-4 pb-10 pt-5 md:pt-10">
        <header className="mb-5">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">재미로 보는 공부 관상</h1>
          <p className="mt-2 text-ink/70">나는 어떤 공부 캐릭터일까? 얼굴 사진을 고르면 알려 줘요.</p>
        </header>
        <FaceReader />
      </main>
      <SiteFooter />
    </>
  );
}
