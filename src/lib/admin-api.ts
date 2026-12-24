import "server-only";

import { NextResponse } from "next/server";
import { AccessError, currentAdmin } from "./auth";

/** 관리자 API 공통 문지기 — 권한이 없으면 응답을 돌려주고, 있으면 null */
export async function denyIfNotAdmin(): Promise<NextResponse | null> {
  try {
    await currentAdmin();
    return null;
  } catch (e) {
    if (e instanceof AccessError) return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
    throw e;
  }
}
