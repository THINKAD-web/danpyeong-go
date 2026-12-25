import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { dayLabel, formatCode, formatPhone, maskPhone, STAGE_LABEL } from "@/lib/event/rules";
import { getEvent } from "@/lib/event/store";
import ActionButton from "../ActionButton";
import CopyPhones from "../CopyPhones";
import EventForm from "../EventForm";

export const dynamic = "force-dynamic";
const n = (v: number) => v.toLocaleString("ko-KR");

export default async function EventAdminPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return null;
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) notFound();
  const { stage } = e;
  const entries = e.purgedAt ? e.entryTotal : e._count.entries;
  const winners = e.winners.filter((w) => !w.voidAt);
  const seats = e.prizes.reduce((sum, p) => sum + p.count, 0);
  const canUnpublish = !e.purgedAt && stage !== "draft" && entries === 0;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <Link href="/admin/events" className="inline-flex min-h-[44px] items-center text-sm font-bold text-brand">이벤트 목록</Link>
        <h1 className="font-display text-3xl font-bold">{e.title}</h1>
        <p className="mt-1 text-sm text-ink/70"><b className="text-ink">{STAGE_LABEL[stage]}</b> · 응모 {dayLabel(e.startDay)}~{dayLabel(e.endDay)} · 발표 {dayLabel(e.announceDay)} · 전화번호 삭제 {dayLabel(e.deleteDay)}</p>
      </div>

      {stage !== "draft" && (
        <dl className="grid grid-cols-3 gap-3">
          {([["응모", `${n(entries)}명`], ["나간 코드", e.purgedAt ? "–" : `${n(e._count.codes)}개`], ["뽑을 인원", `${n(seats)}명`]] as const).map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-ink/10 bg-white p-4"><dt className="text-sm text-ink/70">{k}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{v}</dd></div>
          ))}
        </dl>
      )}

      <section className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold">다음 할 일</h2>
        <p className="mb-4 mt-1 text-sm text-ink/75">{GUIDE[stage]}</p>
        <div className="flex flex-wrap gap-2">
          {stage !== "purged" && <Link href={`/admin/events/${id}/preview`} className="flex min-h-[44px] items-center rounded-xl border border-ink/20 px-4 text-sm font-bold hover:bg-ink/5">응모 화면 미리보기</Link>}
          {stage === "draft" && <ActionButton id={id} body={{ action: "publish" }} primary ask={`'${e.title}'을(를) 공개할까요?\n${e.startDay}부터 운영 사이트에서 응모를 받아요. 응모자가 생기면 내용을 고칠 수 없어요.`}>공개하기</ActionButton>}
          {(stage === "active" || stage === "upcoming") && <ActionButton id={id} body={{ action: "pause" }} ask="응모를 잠시 멈출까요? 언제든 다시 받을 수 있어요.">응모 멈추기</ActionButton>}
          {stage === "paused" && <ActionButton id={id} body={{ action: "resume" }} primary>응모 다시 받기</ActionButton>}
          {stage === "ended" && entries > 0 && <ActionButton id={id} body={{ action: "draw" }} primary ask={`응모 ${n(entries)}명 중 ${n(Math.min(entries, seats))}명을 추첨할까요?\n추첨은 한 번만 할 수 있어요.`}>추첨하기</ActionButton>}
          {stage === "drawn" && <ActionButton id={id} body={{ action: "announce" }} primary ask="당첨을 발표할까요?\n응모자가 코드로 당첨 여부를 볼 수 있게 되고, 되돌릴 수 없어요.">당첨 발표하기</ActionButton>}
          {stage === "announced" && <ActionButton id={id} body={{ action: "purge" }} ask={`응모자 ${n(entries)}명의 전화번호와 당첨 기록을 지금 모두 지울까요?\n되돌릴 수 없고, 당첨 확인도 할 수 없게 돼요.`}>전화번호 지금 지우기</ActionButton>}
          {canUnpublish && <ActionButton id={id} body={{ action: "unpublish" }} ask="작성 중으로 되돌릴까요? 운영 사이트에서 사라져요.">작성 중으로 되돌리기</ActionButton>}
          {stage === "draft" && <ActionButton id={id} body={{ action: "delete" }} goTo="/admin/events" ask="이 이벤트를 지울까요?">지우기</ActionButton>}
        </div>
      </section>

      {stage === "draft" ? (
        <EventForm id={id} initial={{ title: e.title, summary: e.summary, notes: e.notes, prizes: e.prizes, startDay: e.startDay, endDay: e.endDay, announceDay: e.announceDay, deleteDay: e.deleteDay }} />
      ) : (
        <section>
          <h2 className="mb-3 text-lg font-bold">{e.drawnAt && !e.purgedAt ? `당첨자 ${n(winners.length)}명` : "경품"}</h2>
          {e.drawnAt && !e.purgedAt && <div className="mb-3"><CopyPhones phones={winners.filter((w) => !w.sentAt).map((w) => formatPhone(w.phone))} /></div>}
          <div className="space-y-4">
            {e.prizes.map((p, i) => {
              const rows = e.winners.filter((w) => w.prize === i);
              return (
                <div key={i} className="rounded-2xl border border-ink/10 bg-white">
                  <h3 className="p-4 font-bold">{p.name} <span className="font-normal text-ink/75">· {p.item} · {n(p.count)}명</span></h3>
                  {rows.length > 0 && (
                    <ul className="divide-y divide-ink/10 border-t border-ink/10">
                      {rows.map((w) => (
                        <li key={w.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 ${w.voidAt ? "text-ink/60" : ""}`}>
                          <span className="min-w-0 flex-1 basis-52 tabular-nums"><b className={w.voidAt ? "line-through" : ""}>{w.voidAt ? maskPhone(w.phone) : formatPhone(w.phone)}</b> <span className="ml-2 text-sm text-ink/70">{formatCode(w.code)}</span></span>
                          {w.voidAt ? <span className="py-2 text-sm">당첨 취소</span> : (
                            <span className="flex gap-2">
                              <ActionButton id={id} body={{ action: "sent", entryId: w.id, sent: !w.sentAt }}>{w.sentAt ? "보냄 ✓" : "보냄으로 표시"}</ActionButton>
                              {!w.sentAt && <ActionButton id={id} body={{ action: "redraw", entryId: w.id }} ask={`${formatPhone(w.phone)} 당첨을 취소하고 다른 응모자를 새로 뽑을까요?\n되돌릴 수 없어요.`}>취소하고 다시 뽑기</ActionButton>}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

const GUIDE = {
  draft: "내용을 확인하고 공개해 주세요. 공개 전에는 관리자만 볼 수 있어요.",
  upcoming: "시작일이 되면 자동으로 응모를 받아요.",
  active: "응모를 받고 있어요. 마감일이 지나면 추첨할 수 있어요.",
  paused: "응모를 멈춘 상태예요. 새 코드도 나가지 않아요.",
  ended: "응모가 끝났어요. 추첨해 주세요. 응모자가 없으면 추첨할 수 없어요.",
  drawn: "당첨자를 확인하고 발표해 주세요. 아직 응모자에게는 보이지 않아요.",
  announced: "경품을 보내고 '보냄으로 표시'를 눌러 주세요. 삭제일이 지나면 전화번호를 자동으로 지워요.",
  purged: "응모 정보를 모두 지웠어요. 응모 수만 남아 있어요.",
} as const;
