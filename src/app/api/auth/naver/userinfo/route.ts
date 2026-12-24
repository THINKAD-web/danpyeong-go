import { NextRequest, NextResponse } from "next/server";
import { toOidcUserInfo } from "@/lib/naver-userinfo";

export const dynamic = "force-dynamic";

// GET /api/auth/naver/userinfo
// Clerk 커스텀 연결(naver)의 User info URL. 받은 네이버 접근 토큰으로 프로필을 조회해 표준 형식으로 돌려준다.
// 토큰은 네이버에만 전달하고 저장하거나 기록하지 않는다. 유효한 토큰이 없으면 아무 정보도 주지 않는다.
export async function GET(req: NextRequest) {
  const authorization = req.headers.get("authorization") ?? "";
  if (!/^Bearer \S+$/i.test(authorization)) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }
  try {
    const res = await fetch("https://openapi.naver.com/v1/nid/me", {
      headers: { Authorization: authorization },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const info = res.ok ? toOidcUserInfo(await res.json()) : null;
    if (!info) return NextResponse.json({ error: "invalid_token" }, { status: 401 });
    return NextResponse.json(info, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "upstream_unavailable" }, { status: 502 });
  }
}
