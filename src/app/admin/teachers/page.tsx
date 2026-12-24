import Link from "next/link";
import { isFixedAdmin } from "@/lib/admin-access";
import { findTeachers } from "@/lib/admin-stats";
import { getAdmin } from "@/lib/auth";
import RoleButton from "./RoleButton";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function TeachersPage({ searchParams }: Props) {
  const admin = await getAdmin();
  if (!admin) return null; // 안내 화면은 layout 이 보여 준다
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, parseInt(one(sp.page), 10) || 1));
  const { total, pages, teachers } = await findTeachers(q, page);
  const href = (p: number) => `/admin/teachers?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;
  const pager = "flex min-h-[44px] items-center rounded-xl border border-ink/20 bg-white px-4 text-sm font-bold";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-3xl font-bold">교사</h1>
      <p className="mt-1 text-sm text-ink/70">교사 화면에 한 번이라도 들어온 계정이에요. 가입만 하고 들어오지 않은 계정은 나오지 않아요.</p>
      <form role="search" className="mt-4 flex max-w-lg gap-2">
        <input name="q" type="search" defaultValue={q} aria-label="이름 또는 이메일" placeholder="이름 또는 이메일" className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-ink/25 bg-white px-3 text-base" />
        <button className="min-h-[44px] rounded-xl bg-brand px-5 font-bold text-white">찾기</button>
      </form>
      <p className="mt-4 text-sm font-bold">{q ? `'${q}' 검색 결과 ` : "전체 "}{total.toLocaleString("ko-KR")}명{q && <Link href="/admin/teachers" className="ml-3 text-brand underline">전체 보기</Link>}</p>

      <ul className="mt-2 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
        {teachers.length === 0 && <li className="p-8 text-center text-ink/70">{q ? "찾는 교사가 없어요." : "아직 이용한 교사가 없어요."}</li>}
        {teachers.map((t) => {
          const fixed = isFixedAdmin(t.email);
          const isAdmin = fixed || t.role === "ADMIN";
          return (
            <li key={t.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
              <div className="min-w-0 flex-1 basis-60">
                <p className="flex items-center gap-2 font-bold"><span className="truncate">{t.name}</span>{isAdmin && <span className="shrink-0 rounded-full bg-brand/10 px-2 py-0.5 text-xs text-brand">관리자</span>}</p>
                <p className="truncate text-sm text-ink/70">{t.email ?? "이메일 없음"}</p>
              </div>
              <dl className="flex w-full justify-between gap-x-3 text-right text-sm tabular-nums sm:grid sm:w-auto sm:grid-cols-5 sm:gap-x-4">
                {([["평가", t.tests], ["응시", t.attempts], ["AI", t.aiCalls], ["마지막 이용", t.lastUsed.slice(2)], ["첫 이용", t.joined.slice(2)]] as const).map(([k, v]) => (
                  <div key={k}><dt className="whitespace-nowrap text-xs text-ink/70">{k}</dt><dd className="whitespace-nowrap font-bold">{v}</dd></div>
                ))}
              </dl>
              <div className="w-full sm:w-28 sm:text-right">
                {t.clerkId === admin.id ? <span className="text-sm text-ink/70">나</span> : fixed ? <span className="text-sm text-ink/70">고정 관리자</span> : <RoleButton id={t.id} name={t.name} isAdmin={isAdmin} />}
              </div>
            </li>
          );
        })}
      </ul>

      {pages > 1 && (
        <nav aria-label="쪽 이동" className="mt-4 flex items-center justify-center gap-4">
          {page > 1 && <Link href={href(page - 1)} className={pager}>이전</Link>}
          <span className="text-sm tabular-nums">{page} / {pages}</span>
          {page < pages && <Link href={href(page + 1)} className={pager}>다음</Link>}
        </nav>
      )}
    </main>
  );
}
