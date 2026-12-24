import type { Metadata } from "next";

export const metadata: Metadata = {
  // 학생의 응시·결과 링크 — 검색에 노출하지 않는다
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
