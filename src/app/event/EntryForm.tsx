"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { COMPANY } from "@/components/SiteFooter";
import { CODE_LENGTH, dayLabel, formatCode, normalizeCode } from "@/lib/event/rules";
import type { EntryStatus } from "@/lib/event/store";

const input = "min-h-[52px] w-full rounded-xl border border-ink/30 bg-white px-4 text-lg";
const primary = "app-press min-h-[52px] w-full rounded-xl bg-brand px-5 text-lg font-bold text-white disabled:opacity-50";

async function call<T>(method: "POST" | "DELETE", path: string, body: object): Promise<T> {
  const res = await fetch(`/api/event/${path}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(data?.error ?? "인터넷 연결을 확인하고 다시 해 주세요.");
  return data as T;
}
const showCode = (raw: string) => {
  const c = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
  return c.length > 4 ? formatCode(c) : c;
};
const showPhone = (raw: string) => {
  const n = raw.replace(/\D/g, "").slice(0, 11);
  return [n.slice(0, 3), n.slice(3, 7), n.slice(7)].filter(Boolean).join("-");
};

type FormProps = { deleteDay: string; announceDay: string; sample?: boolean };

export function EntryForm({ deleteDay, announceDay, sample }: FormProps) {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [guardian, setGuardian] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // 아이가 보낸 주소(/event#ABCD2345)로 열면 코드를 채운다. # 뒤는 서버로 전송되지 않는다
  useEffect(() => {
    const fill = () => {
      const c = normalizeCode(window.location.hash.slice(1));
      if (c) setCode(formatCode(c));
    };
    fill();
    window.addEventListener("hashchange", fill);
    return () => window.removeEventListener("hashchange", fill);
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sample) return setError("미리보기 화면이라 응모되지 않아요.");
    setBusy(true);
    setError("");
    try {
      await call("POST", "entry", { code, phone, guardian, privacy });
      setPhone("");
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section role="status" className="space-y-3 rounded-3xl border border-ink/10 bg-white p-6 text-center">
        <h2 className="text-2xl font-bold">응모했어요!</h2>
        <p>{dayLabel(announceDay)}에 이 페이지에서 응모 코드로 당첨을 확인해 주세요.</p>
        <p className="rounded-2xl bg-sun/25 p-4 text-3xl font-bold tracking-wider">{code}</p>
        <p className="text-sm text-ink/75">당첨 확인에 꼭 필요하니 화면을 캡처해 두세요.</p>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
      <div>
        <h2 className="text-2xl font-bold">보호자 응모</h2>
        <p className="mt-1 rounded-xl bg-coral/10 p-3 text-sm font-bold">어린이는 여기에 전화번호를 적지 말고, 보호자에게 보여 주세요.</p>
      </div>
      <label className="block">
        <span className="mb-1.5 block font-bold">응모 코드</span>
        <input required value={code} onChange={(e) => setCode(showCode(e.target.value))} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="예: ABCD-2345" className={`${input} font-bold uppercase tracking-wider`} />
        <span className="mt-1 block text-sm text-ink/70">방탈출에 성공하면 나와요. <Link href="/escape" className="font-bold text-brand underline">방탈출 하러 가기</Link></span>
      </label>
      <label className="block">
        <span className="mb-1.5 block font-bold">보호자 휴대전화 번호</span>
        <input required value={phone} onChange={(e) => setPhone(showPhone(e.target.value))} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="010-0000-0000" className={input} />
      </label>
      <div className="space-y-3 border-t border-ink/10 pt-4">
        <Check checked={guardian} onChange={setGuardian}><b className="text-red-700">[필수]</b> 저는 만 14세 이상이고, 참여한 어린이의 보호자예요.</Check>
        <Check checked={privacy} onChange={setPrivacy}><b className="text-red-700">[필수]</b> 개인정보 수집·이용에 동의해요.</Check>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-ink/5 p-3 text-sm leading-relaxed">
          <dt className="font-bold">받는 곳</dt><dd>{COMPANY.name}</dd>
          <dt className="font-bold">항목</dt><dd>보호자 휴대전화 번호</dd>
          <dt className="font-bold">목적</dt><dd>중복 응모 확인, 당첨 안내, 경품 발송</dd>
          <dt className="font-bold">보관</dt><dd><b>{dayLabel(deleteDay)}까지 보관한 뒤 삭제</b></dd>
          <dt className="font-bold">거부</dt><dd>동의하지 않을 수 있지만, 그러면 응모할 수 없어요.</dd>
        </dl>
        <p className="text-sm text-ink/70">광고 문자는 보내지 않아요. 자세한 내용은 <Link href="/privacy" target="_blank" className="font-bold underline">개인정보처리방침</Link>에 있어요.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
      <button disabled={busy} className={primary}>{busy ? "응모하는 중…" : "응모하기"}</button>
    </form>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
      <input required type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 accent-[#3d5af1]" />
      <span>{children}</span>
    </label>
  );
}

export function CheckForm() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useState<EntryStatus | null>(null);

  async function run(work: () => Promise<EntryStatus | null>) {
    setBusy(true);
    setError("");
    try {
      setFound(await work());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const look = () => call<EntryStatus>("POST", "check", { code });

  return (
    <section className="space-y-4 rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-bold">내 응모 · 당첨 확인</h2>
      <form onSubmit={(e) => { e.preventDefault(); void run(look); }} className="flex gap-2">
        <input required aria-label="응모 코드" value={code} onChange={(e) => { setCode(showCode(e.target.value)); setFound(null); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-2345" className={`${input} min-w-0 flex-1 font-bold uppercase tracking-wider`} />
        <button disabled={busy} className="app-press min-h-[52px] shrink-0 rounded-xl bg-ink px-5 font-bold text-white disabled:opacity-50">확인</button>
      </form>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}
      {found && (
        <div role="status" className={`rounded-2xl p-4 leading-relaxed ${found.state === "won" ? "bg-sun/30" : "bg-ink/5"}`}>
          <p className="text-sm text-ink/75">{found.title}</p>
          {found.state === "won" && <><p className="mt-1 text-xl font-bold">축하해요! 당첨됐어요</p><p className="font-bold">{found.prize}</p><p className="mt-1 text-sm">응모한 전화번호로 경품을 보내 드려요.</p></>}
          {found.state === "lost" && <p className="mt-1 font-bold">아쉽지만 이번에는 당첨되지 않았어요. 참여해 주셔서 고마워요!</p>}
          {found.state === "entered" && <p className="mt-1 font-bold">응모가 잘 들어왔어요. {dayLabel(found.announceDay)}에 다시 확인해 주세요.</p>}
          {found.state === "none" && <p className="mt-1 font-bold">아직 응모하지 않은 코드예요. 보호자가 응모해 주세요.</p>}
          {found.canCancel && (
            <button type="button" disabled={busy} className="mt-2 min-h-[44px] text-sm font-bold underline" onClick={() => {
              if (window.confirm("응모를 취소하고 전화번호를 지울까요?")) void run(async () => { await call("DELETE", "entry", { code }); return look(); });
            }}>응모 취소하고 전화번호 지우기</button>
          )}
        </div>
      )}
    </section>
  );
}
