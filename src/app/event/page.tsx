import type { Metadata } from "next";
import Link from "next/link";
import { Emoji3D } from "@/components/Emoji3D";
import SiteFooter from "@/components/SiteFooter";
import { dayLabel } from "@/lib/event/rules";
import { publicEvents } from "@/lib/event/store";
import { pageMeta } from "@/lib/page-meta";
import { CheckForm, EntryForm } from "./EntryForm";
import { EventCard } from "./EventCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "이벤트 | 단평GO",
  description: "단평GO 방탈출에 성공하고 보호자와 함께 응모하는 이벤트예요.",
  ...pageMeta("/event"),
};

export default async function EventPage() {
  const events = await publicEvents();
  const open = events.find((e) => e.stage === "active" || e.stage === "paused");
  const next = events.filter((e) => e.stage === "upcoming").at(-1);
  const main = open ?? next;
  const past = events.filter((e) => ["ended", "drawn", "announced"].includes(e.stage));

  return (
    <>
      <main className="mx-auto max-w-2xl space-y-5 px-4 pb-10 pt-5 md:pt-10">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">이벤트</h1>
        {main && <EventCard event={main} badge={main.stage === "active" ? `${dayLabel(main.endDay)}까지` : main.stage === "paused" ? "잠시 멈췄어요" : `${dayLabel(main.startDay)} 시작`} />}
        {main?.stage === "active" && <EntryForm deleteDay={main.deleteDay} announceDay={main.announceDay} />}
        {past.map((e) => (
          <section key={e.id} className="rounded-3xl border border-ink/10 bg-white p-5">
            <h2 className="font-bold">{e.title}</h2>
            <p className="mt-1 text-sm text-ink/75">{e.stage === "announced" ? "당첨을 발표했어요. 아래에서 응모 코드로 확인해 주세요." : `응모가 끝났어요. ${dayLabel(e.announceDay)}에 당첨을 발표해요.`}</p>
          </section>
        ))}
        {events.length > 0 && <CheckForm />}
        {!main && (
          <section className="space-y-3 rounded-3xl border border-ink/10 bg-white p-8 text-center">
            <Emoji3D e="🎁" className="mx-auto !block h-20 w-20" />
            <p className="text-lg font-bold">지금 응모할 수 있는 이벤트가 없어요</p>
            <Link href="/escape" className="inline-flex min-h-[48px] items-center rounded-xl bg-brand px-5 font-bold text-white">방탈출 하러 가기</Link>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
