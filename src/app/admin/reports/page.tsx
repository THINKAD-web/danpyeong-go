import Link from "next/link";
import { FigureStem } from "@/components/QuestionFigure";
import { getAdmin } from "@/lib/auth";
import { kstDay } from "@/lib/kst";
import { findPracticeItem } from "@/lib/practice-bank";
import { prisma } from "@/lib/prisma";
import { REPORT_REASONS, type ReportReason } from "@/lib/question-report";
import ReportActions from "./ReportActions";

export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  if (!(await getAdmin())) return null; // 안내 화면은 layout 이 보여 준다
  const done = (await searchParams).done === "1";
  const [rows, open] = await Promise.all([
    prisma.questionReport.findMany({ where: { doneAt: done ? { not: null } : null }, orderBy: { lastAt: "desc" }, take: 500 }),
    prisma.questionReport.findMany({ where: { doneAt: null }, distinct: ["itemId"], select: { itemId: true } }),
  ]);
  const byItem = new Map<string, typeof rows>();
  for (const r of rows) byItem.set(r.itemId, [...(byItem.get(r.itemId) ?? []), r]);
  const list = [...byItem].map(([itemId, reasons]) => ({ itemId, reasons, total: reasons.reduce((n, r) => n + r.count, 0), found: findPracticeItem(itemId) }));
  if (!done) list.sort((a, b) => b.total - a.total);
  const tab = (on: boolean) => `flex min-h-[44px] items-center rounded-full border px-4 text-sm font-bold ${on ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-3xl font-bold">문제 신고</h1>
      <p className="mt-1 text-sm text-ink/70">공개 문제와 오늘의 5문제에서 들어온 신고예요. 누가 신고했는지는 저장하지 않아요.</p>
      <nav aria-label="신고 상태" className="mt-4 flex gap-2">
        <Link href="/admin/reports" aria-current={done ? undefined : "page"} className={tab(!done)}>확인할 문제 {open.length}</Link>
        <Link href="/admin/reports?done=1" aria-current={done ? "page" : undefined} className={tab(done)}>처리한 문제</Link>
      </nav>
      <ul className="mt-4 space-y-3">
        {list.length === 0 && <li className="rounded-2xl border border-ink/10 bg-white p-8 text-center text-ink/70">{done ? "처리한 신고가 없어요." : "확인할 신고가 없어요."}</li>}
        {list.map(({ itemId, reasons, total, found }) => {
          const why = reasons.map((r) => `${REPORT_REASONS[r.reason as ReportReason] ?? r.reason} ${r.count}번`);
          return (
            <li key={itemId} className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <b>신고 {total}번</b>
                {why.map((w) => <span key={w} className="rounded-full bg-sun/30 px-3 py-1 text-xs font-bold">{w}</span>)}
                <span className="ml-auto text-xs text-ink/70">마지막 {kstDay(reasons[0].lastAt)}</span>
              </div>
              {found ? (
                <>
                  <p className="mt-3 text-sm text-ink/70"><Link href={`/practice/${found.unitKey}`} className="font-bold text-brand underline">{found.label}</Link> · {itemId}</p>
                  <FigureStem small id={itemId} stem={found.item.stem} className="mt-1 whitespace-pre-line font-bold leading-relaxed" />
                  <p className="mt-2 text-sm"><b className="text-green-700">정답: {found.item.answer}</b><span className="text-ink/70"> · 오답: {found.item.distractors.join(" / ")}</span></p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink/80">해설: {found.item.explanation}</p>
                </>
              ) : <p className="mt-3 text-sm">지금은 없는 문제예요 ({itemId})</p>}
              <div className="mt-3">
                <ReportActions itemId={itemId} done={done} copy={`[문제 수정 요청] ${itemId}\n신고: ${why.join(", ")}\n문제: ${found?.item.stem ?? "-"}\n정답: ${found?.item.answer ?? "-"}`} />
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
