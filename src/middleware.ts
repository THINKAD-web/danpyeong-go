import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// 로그인이 필요한 영역 — 교사 화면, 관리자 화면, API
// (예전에는 "공개 목록 밖은 전부 보호"라서 없는 주소도 404 대신 교사 로그인 화면으로 넘어갔다)
const isProtectedArea = createRouteMatcher(["/teacher(.*)", "/admin(.*)", "/api(.*)"]);

// 보호 영역 안이지만 인증 없이 열어 두는 API
const isPublicApi = createRouteMatcher([
  "/api/demo(.*)",
  "/api/play(.*)",
  // Clerk 서버가 네이버 접근 토큰으로 호출한다 (route.ts 참고)
  "/api/auth/naver/userinfo",
  // Clerk 서버 → svix 서명 검증이 인증을 대체한다 (route.ts 참고)
  "/api/webhooks/clerk",
  // Vercel Cron → Authorization: Bearer CRON_SECRET 이 인증을 대체한다 (route.ts 참고)
  "/api/cron/anonymize-attempts",
]);

// 그 밖의 페이지(/, /privacy, /terms, /sign-in, /sign-up, /demo, /play, /practice …)와 없는 주소는 공개 — 없는 주소는 not-found 화면이 뜬다
export default clerkMiddleware(async (auth, req) => {
  if (isProtectedArea(req) && !isPublicApi(req)) {
    // 미인증 시 Clerk 로그인 페이지로 리다이렉트
    await auth.protect();
  }
}, { signInUrl: "/sign-in", signUpUrl: "/sign-up" });

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
