import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = {
  title: "코드로 응시하기 — 단평GO",
  description: "선생님께 받은 평가 코드를 입력하고 단원평가에 바로 응시해요.",
  ...pageMeta("/play"),
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
