import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryForm } from "@/app/event/EntryForm";
import { EventCard } from "@/app/event/EventCard";
import { getAdmin } from "@/lib/auth";
import { dayLabel } from "@/lib/event/rules";
import { getEvent } from "@/lib/event/store";

export const dynamic = "force-dynamic";

export default async function EventPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return null;
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) notFound();
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sun/40 px-4 py-2 text-sm font-bold">미리보기예요. 눌러도 응모되지 않아요. <Link href={`/admin/events/${id}`} className="flex min-h-[44px] items-center underline">돌아가기</Link></p>
      <EventCard event={e} badge={`${dayLabel(e.endDay)}까지`} />
      <EntryForm deleteDay={e.deleteDay} announceDay={e.announceDay} sample />
    </main>
  );
}
