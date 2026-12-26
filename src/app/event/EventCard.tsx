import { Emoji3D } from "@/components/Emoji3D";
import { COMPANY } from "@/components/SiteFooter";
import { dayLabel, type Prize } from "@/lib/event/rules";

export type EventInfo = { title: string; summary: string; notes: string; prizes: Prize[]; startDay: string; endDay: string; announceDay: string; deleteDay: string };

export function EventCard({ event, badge }: { event: EventInfo; badge: string }) {
  const steps = [
    ["🚪", "어린이가 방탈출에 성공해요"],
    ["🎫", "응모 코드를 보호자에게 보여 줘요"],
    ["📱", "보호자가 아래에서 응모해요"],
  ];
  return (
    <article className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
      <header className="bg-brandink p-5 text-center text-white sm:p-7">
        <span className="inline-block rounded-full bg-sun px-3 py-1 text-sm font-bold text-ink">{badge}</span>
        <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{event.title}</h2>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-white/90">{event.summary}</p>
      </header>
      <div className="space-y-6 p-5 sm:p-7">
        <ul className="space-y-2">
          {event.prizes.map((p, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-sun/20 p-3">
              <Emoji3D e="🎁" className="h-10 w-10 shrink-0" />
              <span className="min-w-0 flex-1"><b className="block">{p.name}</b><span className="text-sm text-ink/75">{p.item}</span></span>
              <b className="shrink-0">{p.count.toLocaleString("ko-KR")}명</b>
            </li>
          ))}
        </ul>
        <ol className="grid grid-cols-3 gap-2 text-center text-sm font-bold">
          {steps.map(([e, t], i) => <li key={t} className="rounded-2xl bg-ink/5 p-3"><Emoji3D e={e} className="mx-auto mb-1 !block h-10 w-10" />{i + 1}. {t}</li>)}
        </ol>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="font-bold">응모 기간</dt><dd>{dayLabel(event.startDay)} ~ {dayLabel(event.endDay)}</dd>
          <dt className="font-bold">당첨 발표</dt><dd>{dayLabel(event.announceDay)} · 이 페이지에서 응모 코드로 확인</dd>
          <dt className="font-bold">당첨 방법</dt><dd>추첨 (점수·별 개수와 관계없어요)</dd>
        </dl>
        <details className="rounded-2xl border border-ink/15">
          <summary className="flex min-h-[48px] cursor-pointer items-center px-4 text-sm font-bold">꼭 읽어 주세요</summary>
          <ul className="list-disc space-y-1.5 px-4 pb-4 pl-9 text-sm leading-relaxed text-ink/80">
            <li>응모는 만 14세 이상인 보호자만 할 수 있어요. 어린이의 이름·학교·연락처는 받지 않아요.</li>
            <li>전화번호 하나로 한 번만 응모할 수 있고, 한 사람은 하나의 상에만 당첨돼요.</li>
            <li>번호가 틀렸거나 연락이 닿지 않으면 당첨을 취소하고 다시 추첨할 수 있어요.</li>
            <li>자동 프로그램 등 부정한 방법으로 응모하면 당첨을 취소해요.</li>
            {event.notes.split("\n").map((n) => n.trim()).filter(Boolean).map((n, i) => <li key={i}>{n}</li>)}
            <li>주최: {COMPANY.name} · 문의: {COMPANY.phone}, {COMPANY.email}</li>
          </ul>
        </details>
      </div>
    </article>
  );
}
