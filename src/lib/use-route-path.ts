"use client";

import { useSelectedLayoutSegments } from "next/navigation";

/**
 * 루트 레이아웃에서 쓰는 현재 화면 경로. usePathname 대신 라우트 트리에서 만든다.
 * Vercel 이 캐시된 홈(ISR)을 다시 만들 때 서버의 usePathname 은 "/" 가 아니어서, 메뉴가 빠진 HTML 이 나가고
 * 브라우저에서 화면 전체를 다시 그리는 hydration 오류가 났다. 라우트 트리는 서버와 브라우저에서 항상 같다.
 */
export function useRoutePath(): string {
  return `/${useSelectedLayoutSegments().join("/")}`;
}
