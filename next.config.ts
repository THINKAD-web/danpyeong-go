import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // 홈 디렉터리 등 상위 lockfile 때문에 workspace root가 어긋나면 Clerk 등이 깨질 수 있음
  outputFileTracingRoot: projectRoot,
  // 로그인 전용 페이지는 없다(Clerk 호스팅 로그인 사용). 사용자가 직접 치는 흔한 주소는
  // 교사 홈으로 보내면 미들웨어가 Clerk 로그인으로 이어준다. 404 대신 로그인 화면이 뜨게 하기 위함.
  async redirects() {
    return [
      { source: "/login", destination: "/teacher", permanent: false },
      { source: "/sign-in", destination: "/teacher", permanent: false },
      { source: "/signin", destination: "/teacher", permanent: false },
    ];
  },
};

export default nextConfig;
