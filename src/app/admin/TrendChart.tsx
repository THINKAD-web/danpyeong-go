"use client";

import { useState } from "react";
import type { Point } from "@/lib/admin-stats";

const short = (day: string) => `${+day.slice(5, 7)}/${+day.slice(8)}`;

/** 최근 14일 막대그래프. 값은 막대에 올리거나 초점을 옮기면 위에 나오고, 전체 숫자는 화면의 표에서 볼 수 있다 */
export default function TrendChart({ title, unit, data }: { title: string; unit: string; data: Point[] }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  const picked = at === null ? null : data[at];
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-4" aria-label={`${title}, 최근 ${data.length}일 합계 ${total}${unit}`}>
      <h3 className="text-sm font-bold text-ink/70">{title}</h3>
      <p className="mt-0.5 flex items-baseline gap-1.5">
        <b className="text-2xl tabular-nums">{(picked ? picked.count : total).toLocaleString("ko-KR")}{unit}</b>
        <span className="text-xs text-ink/70">{picked ? short(picked.day) : `최근 ${data.length}일`}</span>
      </p>
      <div className="mt-3 flex h-24 border-b border-ink/20" onPointerLeave={() => setAt(null)}>
        {data.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${short(d.day)} ${d.count}${unit}`}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            onClick={() => setAt(i)}
            className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px focus-visible:outline-offset-0"
          >
            <span
              className={`w-full max-w-[24px] rounded-t ${at === i ? "bg-brandink" : "bg-brand"}`}
              style={{ height: d.count ? `max(3px, ${(d.count / max) * 100}%)` : 0 }}
            />
          </button>
        ))}
      </div>
      <p aria-hidden className="mt-1 flex justify-between text-xs text-ink/70"><span>{short(data[0].day)}</span><span>오늘</span></p>
    </section>
  );
}
