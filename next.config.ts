import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // 홈 디렉터리 등 상위 lockfile 때문에 workspace root가 어긋나면 Clerk 등이 깨질 수 있음
  outputFileTracingRoot: projectRoot,
  // 로그인·가입은 우리 화면(/sign-in, /sign-up — 가입 시 약관 동의)에서 한다.
  // 사용자가 직접 치는 흔한 주소는 로그인 화면으로 보낸다(404 방지).
  async redirects() {
    return [
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/signin", destination: "/sign-in", permanent: false },
      { source: "/signup", destination: "/sign-up", permanent: false },
      { source: "/join", destination: "/sign-up", permanent: false },
    ];
  },
};

export default nextConfig;
