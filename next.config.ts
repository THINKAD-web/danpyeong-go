import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // 홈 디렉터리 등 상위 lockfile 때문에 workspace root가 어긋나면 Clerk 등이 깨질 수 있음
  outputFileTracingRoot: projectRoot,
  async headers() {
    return [
      {
        source: "/.well-known/assetlinks.json",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
  // 로그인·가입은 우리 화면(/sign-in, /sign-up — 가입 시 약관 동의)에서 한다.
  // 사용자가 직접 치는 흔한 주소는 로그인 화면으로 보낸다(404 방지).
  async redirects() {
    return [
      // 예전 주소 → 대표 주소. 프리뷰(*.vercel.app)는 host 가 달라 해당 없음.
      // /api 는 제외: Clerk·네이버가 예전 주소로 보내는 요청과 진행 중인 응시 제출이 끊기지 않게.
      // /_next 는 제외: 배포 순간 예전 주소에 열려 있던 화면이 계속 동작하게. /sw.js 는 리다이렉트되면 갱신되지 않는다.
      {
        source: "/:path((?!api/|_next/|sw\\.js$).*)",
        has: [{ type: "host", value: "danpyeong-go.vercel.app" }],
        destination: "https://danpyeonggo.kr/:path",
        statusCode: 301,
      },
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/signin", destination: "/sign-in", permanent: false },
      { source: "/signup", destination: "/sign-up", permanent: false },
      { source: "/join", destination: "/sign-up", permanent: false },
    ];
  },
};

export default nextConfig;
