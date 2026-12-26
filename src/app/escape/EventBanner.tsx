"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Emoji3D } from "@/components/Emoji3D";

// 목록 화면은 미리 만들어 두는 페이지라 이벤트 여부는 열린 뒤에 확인한다
export default function EventBanner() {
  const [event, setEvent] = useState<{ title: string; until: string } | null>(null);
  useEffect(() => {
    fetch("/api/event/current").then((r) => (r.ok ? r.json() : null)).then(setEvent).catch(() => {});
  }, []);
  if (!event) return null;
  return (
    <Link href="/event" className="app-press mb-6 flex items-center gap-3 rounded-2xl bg-sun p-4 text-ink">
      <Emoji3D e="🎁" className="h-12 w-12 shrink-0" />
      <span className="min-w-0 flex-1"><b className="block">{event.title}</b><span className="text-sm">탈출하고 보호자와 함께 응모해요 · {event.until}까지</span></span>
      <span aria-hidden className="font-bold">보기</span>
    </Link>
  );
}
