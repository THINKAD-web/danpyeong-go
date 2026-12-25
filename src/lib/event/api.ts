import "server-only";

import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import { checkPlayShortCodeRateLimit, clientIpFromHeaders } from "@/lib/play-rate-limit";
import { EventError } from "./store";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const isPreview = () => process.env.VERCEL_ENV === "preview";

/** 로그인 없이 받는 이벤트 API 공통 처리 — 다른 사이트에서 온 요청과 너무 잦은 요청을 막는다 */
export async function publicEventApi<S extends z.ZodTypeAny>(
  req: NextRequest,
  opts: { name: string; perMinute: number; body: S },
  work: (body: z.infer<S>) => Promise<unknown>
): Promise<NextResponse> {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("Forbidden", 403);
  const parsed = opts.body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.");
  // 같은 인터넷(교실·학교)에서 여러 명이 쓰므로 기능별로 따로 센다
  const limited = await checkPlayShortCodeRateLimit(`event-${opts.name}:${clientIpFromHeaders(req.headers)}`, { limit: opts.perMinute });
  if (!limited.ok) return fail(limited.error, 429);
  try {
    const result = await work(parsed.data);
    return result == null ? new NextResponse(null, { status: 204 }) : NextResponse.json(result);
  } catch (e) {
    if (e instanceof EventError) return fail(e.message, 409);
    console.error(`[event-${opts.name}]`, e instanceof Error ? e.message.slice(-200) : e);
    return fail("잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요.", 500);
  }
}
