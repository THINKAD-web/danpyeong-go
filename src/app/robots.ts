import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/dashboard",
        "/teacher",
        "/sign-in",
        "/sign-up",
        "/play/", // 응시·결과 링크. 코드 입력 화면(/play)은 공개
        "/practice/records", // 기기에만 남는 개인 기록
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
