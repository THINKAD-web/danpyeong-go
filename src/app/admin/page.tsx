import { countSignups, getAdmin } from "@/lib/auth";
import { getAdminStats, type Point } from "@/lib/admin-stats";
import TrendChart from "./TrendChart";

export const dynamic = "force-dynamic";

// 대략적인 비용 추정 — 실제 청구와 다를 수 있음, 추세 파악용
const COST_PER_CALL_KRW = 0.04 * 1380;
const n = (v: number) => v.toLocaleString("ko-KR");
const last = (p: Point[]) => p[p.length - 1].count;

export default async function AdminPage() {
  if (!(await getAdmin())) return null; // 안내 화면은 layout 이 보여 준다
  const [data, signups] = await Promise.all([getAdminStats(), countSignups()]);
  const { totals, trends, ai, escape, byUnit } = data;
  const charts = [
    ["처음 이용한 교사", "명", trends.users],
    ["만든 평가", "개", trends.tests],
    ["학생 응시", "회", trends.attempts],
    ["AI 문항 생성", "회", trends.ai],
    ...(escape.ready ? [["방탈출 시작", "회", trends.escape] as const] : []),
  ] as [string, string, Point[]][];
  const usage = Math.min(100, Math.round((ai.today / ai.limit) * 100));
  const unitMax = byUnit[0]?.count ?? 1;

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-bold">운영 현황</h1>
        <p className="mt-1 text-sm text-ink/70">
          {new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })} 기준 · 하루는 한국 시간 자정에 바뀌어요
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="가입한 교사" value={signups === null ? "확인 못 함" : `${n(signups)}명`} sub={`이용 시작 ${n(totals.teachers)}명 · 오늘 +${last(trends.users)}`} />
        <Stat label="배포한 평가" value={`${n(totals.published)}개`} sub={`만든 평가 ${n(totals.tests)}개 · 오늘 +${last(trends.tests)}`} />
        <Stat label="학생 응시" value={`${n(totals.submitted)}회`} sub={`오늘 +${last(trends.attempts)}`} />
        <Stat label="문항" value={`${n(totals.questions)}개`} sub={`AI 생성 누적 ${n(ai.totalQuestions)}개`} />
      </dl>

      <section>
        <H2>최근 14일</H2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {charts.map(([title, unit, points]) => <TrendChart key={title} title={title} unit={unit} data={points} />)}
        </div>
        <details className="mt-3 rounded-2xl border border-ink/10 bg-white">
          <summary className="flex min-h-[44px] cursor-pointer items-center px-4 text-sm font-bold">날짜별 숫자 표로 보기</summary>
          <div className="overflow-x-auto px-4 pb-4">
            <table className="w-full min-w-[520px] text-right text-sm tabular-nums">
              <thead><tr className="border-b border-ink/15 text-xs text-ink/70"><th className="py-2 text-left">날짜</th>{charts.map(([t]) => <th key={t} className="py-2 pl-3">{t}</th>)}</tr></thead>
              <tbody>
                {trends.users.map((p, i) => trends.users.length - 1 - i).map((i) => (
                  <tr key={i} className="border-b border-ink/5"><th className="py-1.5 text-left font-medium">{trends.users[i].day}</th>{charts.map(([t, , ps]) => <td key={t} className="py-1.5 pl-3">{n(ps[i].count)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section>
        <H2>방탈출 게임</H2>
        {!escape.ready && (
          <p className="mb-3 rounded-xl bg-sun/25 p-3 text-sm font-bold">아직 이용 횟수를 모으지 않고 있어요. DB에 집계 표(EscapeDailyStat)를 추가하면 그때부터 숫자가 쌓여요.</p>
        )}
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[560px] text-right text-sm tabular-nums">
            <thead><tr className="border-b border-ink/15 text-xs text-ink/70"><th className="px-4 py-3 text-left">게임</th><th className="px-3 text-left">공개</th><th className="px-3">최근 7일 시작</th><th className="px-3">누적 시작</th><th className="px-3">탈출 성공</th><th className="px-4">성공 비율</th></tr></thead>
            <tbody>
              {escape.games.map((g) => {
                const show = (v: string) => (escape.ready && !g.openText ? v : "–");
                return (
                  <tr key={g.id} className="border-b border-ink/5 last:border-0">
                    <th className="px-4 py-2.5 text-left font-bold">{g.grade}학년 {g.title}</th>
                    <td className="whitespace-nowrap px-3 text-left">{g.openText ? `${g.openText} 예정` : "공개 중"}</td>
                    <td className="px-3">{show(n(g.weekStarts))}</td>
                    <td className="px-3">{show(n(g.starts))}</td>
                    <td className="px-3">{show(n(g.clears))}</td>
                    <td className="px-4">{show(g.starts ? `${Math.min(100, Math.round((g.clears / g.starts) * 100))}%` : "–")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink/70">누가 했는지는 저장하지 않고 횟수만 세요. 로그인 없이 세는 참고용 숫자라 경품 기준으로는 쓰지 마세요.</p>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <H2>AI 사용량</H2>
          <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-4">
            <div>
              <p className="flex items-baseline justify-between text-sm"><span className="font-bold">오늘 {n(ai.today)}회 / 하루 한도 {n(ai.limit)}회</span><b>{usage >= 80 && "⚠ 한도 임박 "}{usage}%</b></p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand/15"><div className={`h-full rounded-full ${usage >= 80 ? "bg-coral" : "bg-brand"}`} style={{ width: `${usage}%` }} /></div>
              <p className="mt-2 text-xs text-ink/70">오늘 문항 {n(ai.todayQuestions)}개 · 최근 7일 {n(ai.week)}회 · 누적 {n(ai.total)}회</p>
            </div>
            <p className="border-t border-ink/10 pt-3 text-sm">누적 비용 추정 <b>약 {n(Math.round(ai.total * COST_PER_CALL_KRW))}원</b> <span className="text-xs text-ink/70">1회 약 55원으로 계산한 값이라 실제 청구액과 달라요.</span></p>
            <div className="border-t border-ink/10 pt-3">
              <h3 className="mb-1 text-sm font-bold">많이 쓴 교사</h3>
              {ai.byUser.length === 0 && <p className="text-sm text-ink/70">아직 사용 기록이 없어요.</p>}
              <ol className="text-sm">{ai.byUser.map((u) => <li key={u.id} className="flex gap-3 py-1"><span className="min-w-0 flex-1 truncate">{u.name}</span><span className="tabular-nums text-ink/70">{n(u.questions)}문항</span><b className="w-14 text-right tabular-nums">{n(u.calls)}회</b></li>)}</ol>
            </div>
          </div>
        </section>
        <section>
          <H2>문항이 많은 단원</H2>
          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            {byUnit.length === 0 && <p className="text-sm text-ink/70">아직 만든 문항이 없어요.</p>}
            <ul className="space-y-3">
              {byUnit.map((u) => (
                <li key={u.id} className="text-sm">
                  <p className="flex justify-between gap-3"><span className="min-w-0 truncate">{u.name}</span><b className="tabular-nums">{n(u.count)}개</b></p>
                  <div aria-hidden className="mt-1 h-2 rounded-r bg-brand" style={{ width: `${(u.count / unitMax) * 100}%` }} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-lg font-bold">{children}</h2>;
}
function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4">
      <dt className="text-sm text-ink/70">{label}</dt>
      <dd className="mt-1 text-2xl font-bold sm:text-3xl">{value}</dd>
      <dd className="mt-1 text-xs text-ink/70">{sub}</dd>
    </div>
  );
}
