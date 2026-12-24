import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = {
  title: "샘플 문항 보기 — 단평GO",
  description: "가입 없이 초등 수학·국어·영어 AI 단원평가 샘플 문항을 미리 확인해 보세요.",
  ...pageMeta("/demo"),
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
