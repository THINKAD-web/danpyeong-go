"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { EventInput, Prize } from "@/lib/event/rules";

const box = "min-h-[44px] w-full rounded-xl border border-ink/25 bg-white px-3 py-2 text-base";

export default function EventForm({ id, initial }: { id?: string; initial: EventInput }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof EventInput>(k: K, value: EventInput[K]) => {
    setMsg(null);
    setV((o) => ({ ...o, [k]: value }));
  };
  const setPrize = (i: number, p: Partial<Prize>) => set("prizes", v.prizes.map((x, j) => (j === i ? { ...x, ...p } : x)));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(id ? `/api/admin/events/${id}` : "/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { action: "update", data: v } : v),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error);
      if (!id) return router.push(`/admin/events/${data.id}`);
      setMsg({ ok: true, text: "저장했어요." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || "저장하지 못했어요. 다시 시도해 주세요." });
    } finally {
      setBusy(false);
    }
  }

  const days = [["startDay", "시작일"], ["endDay", "마감일 (이날까지)"], ["announceDay", "발표일"], ["deleteDay", "전화번호 삭제일"]] as const;
  return (
    <form onSubmit={save} className="space-y-5 rounded-2xl border border-ink/10 bg-white p-4 sm:p-6">
      <Field label="이벤트 이름"><input required maxLength={60} value={v.title} onChange={(e) => set("title", e.target.value)} className={box} /></Field>
      <Field label="소개 글"><textarea required maxLength={500} rows={3} value={v.summary} onChange={(e) => set("summary", e.target.value)} className={box} /></Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-bold">경품 (위에서부터 차례로 추첨해요)</legend>
        <ul className="space-y-2">
          {v.prizes.map((p, i) => (
            <li key={i} className="grid grid-cols-[1fr_5.5rem_auto] gap-2 rounded-xl bg-ink/5 p-2 sm:grid-cols-[10rem_1fr_6rem_auto]">
              <input required aria-label={`${i + 1}번째 상 이름`} placeholder="상 이름" maxLength={30} value={p.name} onChange={(e) => setPrize(i, { name: e.target.value })} className={`${box} col-span-3 sm:col-span-1`} />
              <input required aria-label={`${i + 1}번째 경품`} placeholder="경품" maxLength={60} value={p.item} onChange={(e) => setPrize(i, { item: e.target.value })} className={box} />
              <label className="flex items-center gap-1 text-sm"><input required aria-label={`${i + 1}번째 당첨 인원`} type="number" min={1} max={1000} value={p.count || ""} onChange={(e) => setPrize(i, { count: Number(e.target.value) })} className={`${box} text-right`} />명</label>
              <button type="button" disabled={v.prizes.length === 1} onClick={() => set("prizes", v.prizes.filter((_, j) => j !== i))} className="min-h-[44px] px-2 text-sm font-bold text-ink/70 underline disabled:opacity-30">빼기</button>
            </li>
          ))}
        </ul>
        {v.prizes.length < 10 && <button type="button" onClick={() => set("prizes", [...v.prizes, { name: "", item: "", count: 1 }])} className="mt-2 min-h-[44px] rounded-xl border border-ink/20 px-4 text-sm font-bold">경품 추가</button>}
      </fieldset>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {days.map(([k, label]) => <Field key={k} label={label}><input required type="date" value={v[k]} onChange={(e) => set(k, e.target.value)} className={box} /></Field>)}
      </div>
      <p className="text-sm text-ink/70">발표일은 마감 다음 날부터, 삭제일은 마감 후 90일 안에서 고를 수 있어요. 삭제일이 지나면 전화번호를 자동으로 지워요.</p>
      <Field label="추가 유의사항 (한 줄에 하나씩, 없으면 비워 두세요)"><textarea maxLength={2000} rows={3} value={v.notes} onChange={(e) => set("notes", e.target.value)} className={box} /></Field>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`font-bold ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
      <button disabled={busy} className="min-h-[48px] rounded-xl bg-brand px-6 font-bold text-white disabled:opacity-50">{busy ? "저장 중…" : id ? "저장" : "만들기"}</button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-bold">{label}</span>{children}</label>;
}
