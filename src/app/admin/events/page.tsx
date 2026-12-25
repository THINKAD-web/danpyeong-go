import Link from "next/link";
import { getAdmin } from "@/lib/auth";
import { STAGE_LABEL } from "@/lib/event/rules";
import { listEvents, purgeExpired } from "@/lib/event/store";

export const dynamic = "force-dynamic";
const n = (v: number) => v.toLocaleString("ko-KR");

export default async function EventsPage() {
  if (!(await getAdmin())) return null; // 안내 화면은 layout 이 보여 준다
  await purgeExpired(); // 예약 작업이 빠졌더라도 삭제일이 지난 전화번호가 남지 않게
  const events = await listEvents();
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">이벤트</h1>
          <p className="mt-1 text-sm text-ink/70">방탈출에 성공한 어린이가 코드를 받고, 보호자가 응모해요.</p>
        </div>
        <Link href="/admin/events/new" className="flex min-h-[44px] items-center rounded-xl bg-brand px-5 font-bold text-white">새 이벤트</Link>
      </div>
      <ul className="mt-4 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
        {events.length === 0 && <li className="p-8 text-center text-ink/70">아직 만든 이벤트가 없어요.</li>}
        {events.map((e) => (
          <li key={e.id}>
            <Link href={`/admin/events/${e.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4 hover:bg-ink/5">
              <span className="min-w-0 flex-1 basis-60"><b className="block truncate">{e.title}</b><span className="text-sm text-ink/70">{e.startDay} ~ {e.endDay}</span></span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${e.stage === "active" ? "bg-green-100 text-green-900" : e.stage === "ended" || e.stage === "drawn" ? "bg-sun/40" : "bg-ink/10"}`}>{STAGE_LABEL[e.stage]}</span>
              <span className="w-24 text-right text-sm tabular-nums">응모 <b>{n(e.purgedAt ? e.entryTotal : e._count.entries)}</b></span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
