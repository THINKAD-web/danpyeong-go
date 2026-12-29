import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// 로그인이 필요한 영역 — 교사 화면, 관리자 화면, API
// (예전에는 "공개 목록 밖은 전부 보호"라서 없는 주소도 404 대신 교사 로그인 화면으로 넘어갔다)
const isProtectedArea = createRouteMatcher(["/teacher(.*)", "/admin(.*)", "/api(.*)"]);

// 보호 영역 안이지만 인증 없이 열어 두는 API
const isPublicApi = createRouteMatcher([
  "/api/demo(.*)",
  "/api/play(.*)",
  // 방탈출 이용 횟수 (개인정보 없음)
  "/api/escape/event",
  // 공개 문제 오류 신고 (문항·이유별 합계만)
  "/api/practice/report",
  // 이벤트 응모 (보호자가 로그인 없이 쓴다 — lib/event/api.ts 참고)
  "/api/event(.*)",
  // Clerk 서버가 네이버 접근 토큰으로 호출한다 (route.ts 참고)
  "/api/auth/naver/userinfo",
  // Clerk 서버 → svix 서명 검증이 인증을 대체한다 (route.ts 참고)
  "/api/webhooks/clerk",
  // Vercel Cron → Authorization: Bearer CRON_SECRET 이 인증을 대체한다 (route.ts 참고)
  "/api/cron/anonymize-attempts",
  "/api/cron/purge-event-entries",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedArea(req) && !isPublicApi(req)) {
    // 미인증 시 Clerk 로그인 페이지로 리다이렉트
    await auth.protect();
  }
}, { signInUrl: "/sign-in", signUpUrl: "/sign-up" });

// 로그인 정보가 필요한 경로에서만 실행한다. 공개 페이지(/, /pricing, /checkout, /privacy, /account-deletion, /.well-known …)와
// 실행하면 Clerk 개발 환경이 쿠키 없는 방문자를 로그인 서버로 한 번 돌려보내, 검색 로봇과 공유 미리보기가 내용을 읽지 못한다.
// 없는 주소도 여기를 거치지 않고 not-found 화면이 뜬다.
export const config = {
  matcher: ["/teacher/:path*", "/admin/:path*", "/sign-in/:path*", "/sign-up/:path*", "/api/:path*"],
};
