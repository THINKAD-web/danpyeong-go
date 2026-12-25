import "server-only";

import { randomInt } from "crypto";
import { Prisma } from "@prisma/client";
import { kstDay } from "@/lib/kst";
import { prisma } from "@/lib/prisma";
import { type EventInput, makeCode, parsePrizes, pickWinners, stageOf } from "./rules";

/** 화면에 그대로 보여 줄 수 있는 안내 */
export class EventError extends Error {}

const rand = (max: number) => randomInt(max);
const isDuplicate = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

/** 지금 응모를 받는 이벤트 (동시에 하나만 열 수 있다) */
export function activeEvent() {
  const today = kstDay();
  return prisma.promoEvent.findFirst({
    where: { status: "OPEN", startDay: { lte: today }, endDay: { gte: today } },
    orderBy: { startDay: "asc" },
  });
}

/** 응모 페이지에 보일 이벤트: 예정·진행·결과 확인 중 */
export async function publicEvents() {
  const events = await prisma.promoEvent.findMany({
    where: { status: { not: "DRAFT" }, purgedAt: null, deleteDay: { gte: kstDay() } },
    orderBy: { startDay: "desc" },
    take: 5,
  });
  return events.map((e) => ({ ...e, prizes: parsePrizes(e.prizes), stage: stageOf(e, kstDay()) }));
}

/** 방탈출에 성공할 때마다 새 응모 코드를 준다 (교실 태블릿은 여러 아이가 함께 써서 기기별로 묶지 않는다) */
export async function issueCode(gameId: string) {
  const event = await activeEvent();
  if (!event) return null;
  for (let i = 0; ; i++) {
    try {
      const { code } = await prisma.eventCode.create({ data: { code: makeCode(rand), eventId: event.id, gameId } });
      return { code, title: event.title, endDay: event.endDay };
    } catch (e) {
      if (!isDuplicate(e) || i >= 3) throw e;
    }
  }
}

export async function enter(code: string, phone: string) {
  const row = await prisma.eventCode.findUnique({ where: { code }, include: { event: true, entry: { select: { id: true } } } });
  if (!row) throw new EventError("응모 코드를 찾지 못했어요. 글자를 다시 확인해 주세요.");
  const stage = stageOf(row.event, kstDay());
  if (stage === "paused") throw new EventError("지금은 응모를 잠시 멈췄어요. 조금 뒤에 다시 와 주세요.");
  if (stage !== "active") throw new EventError("응모 기간이 끝난 코드예요.");
  if (row.entry) throw new EventError("이미 응모한 코드예요. 아래 '내 응모 확인'에서 볼 수 있어요.");
  try {
    await prisma.eventEntry.create({ data: { eventId: row.eventId, code, phone } });
  } catch (e) {
    if (isDuplicate(e)) throw new EventError("이미 응모한 코드이거나 전화번호예요. 전화번호 하나로 한 번만 응모할 수 있어요.");
    throw e;
  }
}

export type EntryStatus = { state: "none" | "entered" | "won" | "lost"; title: string; announceDay: string; prize?: string; canCancel: boolean };
export async function checkEntry(code: string): Promise<EntryStatus | null> {
  const row = await prisma.eventCode.findUnique({ where: { code }, include: { event: true, entry: true } });
  if (!row) return null;
  const { event, entry } = row;
  const base = { title: event.title, announceDay: event.announceDay, canCancel: !!entry && !event.drawnAt };
  if (!entry) return { ...base, state: "none" };
  if (!event.announcedAt) return { ...base, state: "entered" };
  const prize = entry.prize !== null && !entry.voidAt ? parsePrizes(event.prizes)[entry.prize] : undefined;
  return prize ? { ...base, state: "won", prize: `${prize.name} · ${prize.item}` } : { ...base, state: "lost" };
}

/** 추첨 전에는 응모자가 직접 응모를 취소하고 전화번호를 지울 수 있다 */
export async function cancelEntry(code: string) {
  const { count } = await prisma.eventEntry.deleteMany({ where: { code, event: { drawnAt: null } } });
  if (!count) throw new EventError("취소할 응모가 없거나 이미 추첨이 끝났어요.");
}

// ---------------------------------------------------------------- 관리자

/** 상태를 바꾸는 작업은 이벤트 한 건을 잠그고 차례로 처리한다 (두 번 눌러도 한 번만 추첨) */
function locked<T>(id: string, work: (tx: Prisma.TransactionClient, event: Prisma.PromoEventGetPayload<object>) => Promise<T>) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "PromoEvent" WHERE "id" = ${id} FOR UPDATE`;
    const event = await tx.promoEvent.findUnique({ where: { id } });
    if (!event) throw new EventError("이벤트를 찾을 수 없어요.");
    return work(tx, event);
  }, { timeout: 20_000 });
}

export const createEvent = (data: EventInput) => prisma.promoEvent.create({ data });

export const updateEvent = (id: string, data: EventInput) =>
  locked(id, (tx, e) => {
    if (e.status !== "DRAFT") throw new EventError("공개한 이벤트는 고칠 수 없어요. 응모자가 없으면 '작성 중으로 되돌리기'를 먼저 눌러 주세요.");
    return tx.promoEvent.update({ where: { id }, data });
  });

export const deleteEvent = (id: string) =>
  locked(id, (tx, e) => {
    if (e.status !== "DRAFT") throw new EventError("작성 중인 이벤트만 지울 수 있어요.");
    return tx.promoEvent.delete({ where: { id } });
  });

export const publishEvent = (id: string) =>
  locked(id, async (tx, e) => {
    if (e.status !== "DRAFT") throw new EventError("이미 공개한 이벤트예요.");
    if (e.endDay < kstDay()) throw new EventError("마감일이 이미 지났어요. 날짜를 고쳐 주세요.");
    const clash = await tx.promoEvent.findFirst({
      where: { id: { not: id }, status: { not: "DRAFT" }, startDay: { lte: e.endDay }, endDay: { gte: e.startDay } },
      select: { title: true },
    });
    if (clash) throw new EventError(`'${clash.title}'와 응모 기간이 겹쳐요. 이벤트는 한 번에 하나만 열 수 있어요.`);
    return tx.promoEvent.update({ where: { id }, data: { status: "OPEN" } });
  });

export const unpublishEvent = (id: string) =>
  locked(id, async (tx, e) => {
    if (e.status === "DRAFT") throw new EventError("이미 작성 중이에요.");
    if (e.purgedAt || (await tx.eventEntry.count({ where: { eventId: id } })) > 0) throw new EventError("이미 응모한 사람이 있어서 되돌릴 수 없어요.");
    return tx.promoEvent.update({ where: { id }, data: { status: "DRAFT" } });
  });

export const pauseEvent = (id: string, pause: boolean) =>
  locked(id, (tx, e) => {
    const stage = stageOf(e, kstDay());
    if (pause ? stage !== "active" && stage !== "upcoming" : stage !== "paused") throw new EventError("지금은 바꿀 수 없는 상태예요.");
    return tx.promoEvent.update({ where: { id }, data: { status: pause ? "PAUSED" : "OPEN" } });
  });

export const drawEvent = (id: string) =>
  locked(id, async (tx, e) => {
    if (stageOf(e, kstDay()) !== "ended") throw new EventError(e.drawnAt ? "이미 추첨했어요." : "마감일이 지난 뒤에 추첨할 수 있어요.");
    const entries = await tx.eventEntry.findMany({ where: { eventId: id }, select: { id: true } });
    if (!entries.length) throw new EventError("응모한 사람이 없어요.");
    const prizes = parsePrizes(e.prizes);
    const winners = pickWinners(entries.map((x) => x.id), prizes.map((p) => p.count), rand);
    for (let prize = 0; prize < prizes.length; prize++) {
      const ids = winners.filter((w) => w.prize === prize).map((w) => w.id);
      if (ids.length) await tx.eventEntry.updateMany({ where: { id: { in: ids } }, data: { prize } });
    }
    await tx.promoEvent.update({ where: { id }, data: { drawnAt: new Date() } });
    return winners.length;
  });

export const announceEvent = (id: string) =>
  locked(id, (tx, e) => {
    if (stageOf(e, kstDay()) !== "drawn") throw new EventError(e.announcedAt ? "이미 발표했어요." : "먼저 추첨해 주세요.");
    return tx.promoEvent.update({ where: { id }, data: { announcedAt: new Date() } });
  });

/** 연락이 닿지 않는 당첨자를 취소하고, 당첨되지 않은 응모자 중 한 명을 같은 상으로 새로 뽑는다 */
export const redrawEntry = (id: string, entryId: string) =>
  locked(id, async (tx, e) => {
    if (!e.drawnAt || e.purgedAt) throw new EventError("추첨한 이벤트가 아니에요.");
    const old = await tx.eventEntry.findFirst({ where: { id: entryId, eventId: id, prize: { not: null }, voidAt: null } });
    if (!old) throw new EventError("이미 취소했거나 당첨자가 아니에요.");
    if (old.sentAt) throw new EventError("이미 경품을 보낸 당첨자예요. 발송 표시를 먼저 풀어 주세요.");
    await tx.eventEntry.update({ where: { id: entryId }, data: { voidAt: new Date() } });
    const rest = await tx.eventEntry.findMany({ where: { eventId: id, prize: null }, select: { id: true } });
    const [next] = pickWinners(rest.map((r) => r.id), [1], rand);
    if (next) await tx.eventEntry.update({ where: { id: next.id }, data: { prize: old.prize } });
    return !!next;
  });

export const markSent = (id: string, entryId: string, sent: boolean) =>
  locked(id, async (tx) => {
    const { count } = await tx.eventEntry.updateMany({ where: { id: entryId, eventId: id, prize: { not: null }, voidAt: null }, data: { sentAt: sent ? new Date() : null } });
    if (!count) throw new EventError("당첨자를 찾을 수 없어요.");
  });

/** 응모 정보(전화번호·코드)를 모두 지우고 응모 수만 남긴다 */
export const purgeEvent = (id: string, force = false) =>
  locked(id, async (tx, e) => {
    if (e.purgedAt) return 0;
    if (!force && e.deleteDay >= kstDay()) throw new EventError("아직 삭제일이 지나지 않았어요.");
    if (force && !e.announcedAt) throw new EventError("당첨을 발표한 뒤에 지울 수 있어요.");
    const { count } = await tx.eventEntry.deleteMany({ where: { eventId: id } });
    await tx.eventCode.deleteMany({ where: { eventId: id } });
    await tx.promoEvent.update({ where: { id }, data: { purgedAt: new Date(), entryTotal: count } });
    return count;
  });

/** 삭제일이 지난 이벤트의 응모 정보를 지운다 — 매일 예약 작업과 관리자 화면에서 부른다 */
export async function purgeExpired(): Promise<number> {
  const due = await prisma.promoEvent.findMany({ where: { status: { not: "DRAFT" }, purgedAt: null, deleteDay: { lt: kstDay() } }, select: { id: true } });
  for (const { id } of due) await purgeEvent(id);
  return due.length;
}

export async function listEvents() {
  const events = await prisma.promoEvent.findMany({ orderBy: { startDay: "desc" }, include: { _count: { select: { entries: true, codes: true } } } });
  return events.map((e) => ({ ...e, prizes: parsePrizes(e.prizes), stage: stageOf(e, kstDay()) }));
}

export async function getEvent(id: string) {
  const e = await prisma.promoEvent.findUnique({ where: { id }, include: { _count: { select: { entries: true, codes: true } } } });
  if (!e) return null;
  const winners = e.drawnAt ? await prisma.eventEntry.findMany({ where: { eventId: id, prize: { not: null } }, orderBy: [{ prize: "asc" }, { voidAt: { sort: "asc", nulls: "first" } }, { createdAt: "asc" }] }) : [];
  return { ...e, prizes: parsePrizes(e.prizes), stage: stageOf(e, kstDay()), winners };
}
