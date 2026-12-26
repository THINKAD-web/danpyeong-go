"use client";

import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { useEffect, useMemo, useState } from "react";
import {
  clearPracticeRecords,
  readPracticeHistory,
  readPracticeRecords,
  readPracticeWrong,
  type PracticeHistoryEntry,
  type PracticeRecord,
} from "../practice-records";
import { readDaily } from "@/lib/daily-records";
import { readReview } from "@/lib/review-records";
import { dayKey, STAMP_CLEAR, streakDays } from "@/lib/practice-stamps";
import StampBoard from "./StampBoard";

export type UnitMeta = { subject: string; grade: number; term: number; order: number; name: string };
export type Group = { subject: string; grade: number; slug: string; total: number };

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAY[d.getDay()]})`;
}

function unitLabel(u: UnitMeta): string {
  return `${u.subject} ${u.grade}학년 ${u.term}학기 ${u.order}. ${u.name}`;
}

export default function PracticeRecords({ units, groups }: { units: Record<string, UnitMeta>; groups: Group[] }) {
  const [loaded, setLoaded] = useState(false);
  const [records, setRecords] = useState<Record<string, PracticeRecord>>({});
  const [history, setHistory] = useState<PracticeHistoryEntry[]>([]);
  const [daily, setDaily] = useState<string[]>([]); // 오늘의 5문제와 총정리를 푼 시각
  const [wrong, setWrong] = useState<Record<string, string[]>>({});
  const [confirmClear, setConfirmClear] = useState(false);
  const [shareMsg, setShareMsg] = useState("");

  useEffect(() => {
    setRecords(readPracticeRecords());
    setHistory(readPracticeHistory());
    setWrong(readPracticeWrong());
    setDaily([...Object.values(readDaily().days), ...Object.values(readReview().done)].map((d) => d.at));
    setLoaded(true);
  }, []);

  // 지금 문제 은행에 있는 단원의 기록만 센다 (단원 구성이 바뀌어도 화면이 깨지지 않게)
  const done = useMemo(
    () => Object.entries(records).filter(([k]) => units[k]).map(([k, r]) => ({ key: k, unit: units[k], rec: r })),
    [records, units],
  );

  const avgBest = done.length ? Math.round(done.reduce((n, d) => n + d.rec.best, 0) / done.length) : 0;
  const perfect = done.filter((d) => d.rec.best === 100).length;
  const cleared = done.filter((d) => d.rec.best >= STAMP_CLEAR).length;
  const totalTries = done.reduce((n, d) => n + d.rec.tries, 0);

  // 최근 7일 — 오늘 포함, 공부한 날 표시
  const week = useMemo(() => {
    const studied = new Map<string, number>();
    for (const h of history) studied.set(dayKey(new Date(h.at)), (studied.get(dayKey(new Date(h.at))) ?? 0) + 1);
    // 기록만 있고 히스토리가 없는 옛 기록도 마지막 날짜는 반영
    for (const d of done) if (!history.some((h) => h.k === d.key)) studied.set(dayKey(new Date(d.rec.at)), (studied.get(dayKey(new Date(d.rec.at))) ?? 0) + 1);
    for (const at of daily) studied.set(dayKey(new Date(at)), (studied.get(dayKey(new Date(at))) ?? 0) + 1);
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i));
      return { label: WEEKDAY[d.getDay()], date: d.getDate(), count: studied.get(dayKey(d)) ?? 0, today: i === 6 };
    });
  }, [history, done, daily]);
  const studyDays = week.filter((d) => d.count > 0).length;

  const progress = groups
    .map((g) => {
      const mine = done.filter((d) => d.key.startsWith(`${g.slug}/${g.grade}/`));
      const avg = mine.length ? Math.round(mine.reduce((n, d) => n + d.rec.best, 0) / mine.length) : 0;
      return { ...g, count: mine.length, avg };
    })
    .filter((g) => g.count > 0);

  const review = done
    .filter((d) => d.rec.best < 70)
    .sort((a, b) => a.rec.best - b.rec.best)
    .slice(0, 5);

  const streak = streakDays([...daily, ...history.map((h) => h.at), ...done.map((d) => d.rec.at)]);
  const latest = [...done].sort((a, b) => b.rec.at.localeCompare(a.rec.at))[0]?.key ?? "";

  const recent = [...history].reverse().filter((h) => units[h.k]).slice(0, 10);

  async function shareSummary() {
    const lines = [
      "📒 단평GO 공부 기록",
      `푼 단원 ${done.length}개 · 평균 최고 점수 ${avgBest}점 · 만점 ${perfect}단원`,
      `최근 7일 중 ${studyDays}일 공부했어요`,
      `도장: 정복 ${cleared}개 (그중 만점 ${perfect}개)`,
      ...progress.map((g) => `- ${g.subject} ${g.grade}학년: ${g.count}/${g.total}단원, 평균 ${g.avg}점`),
      review.length ? `다시 보면 좋은 단원: ${review.map((r) => r.unit.name).join(", ")}` : "70점 아래 단원이 없어요 👍",
    ];
    const text = lines.join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "단평GO 공부 기록", text });
        setShareMsg("기록을 보냈어요.");
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareMsg("기록을 복사했어요. 메신저에 붙여 넣어 보내세요.");
    } catch {
      setShareMsg("보내기를 취소했거나 이 브라우저에서 지원하지 않아요.");
    }
  }

  function clearAll() {
    clearPracticeRecords();
    setRecords({});
    setHistory([]);
    setWrong({});
    setDaily([]);
    setConfirmClear(false);
    setShareMsg("");
  }

  return (
    <>
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 md:min-h-screen md:pb-0 md:pt-10">
      <header className="mb-6">
        <h1 className="font-display hidden text-3xl font-bold sm:text-4xl md:block">📒 내 공부 기록</h1>
        <p className="mt-2 text-sm text-ink/60">
          이 기기에서 푼 공개 문제 기록이에요. 가입 없이 이 브라우저에만 저장되고, 이름 같은 개인정보는 남지 않아요.
          다른 기기에서는 보이지 않아요.
        </p>
      </header>

      {!loaded ? (
        <p className="text-sm text-ink/50">기록을 불러오는 중이에요…</p>
      ) : done.length === 0 ? (
        <section className="card p-6 text-center">
          <p className="text-4xl" aria-hidden>
            🌱
          </p>
          <p className="font-display mt-2 text-xl font-bold">아직 푼 단원이 없어요</p>
          <p className="mt-2 text-sm text-ink/60">단원 하나를 끝까지 풀면 여기에 점수와 공부한 날이 쌓여요.</p>
          <Link href="/practice" className="card mt-5 inline-flex min-h-[48px] items-center bg-brand px-6 font-bold text-white">
            공개 문제 풀러 가기
          </Link>
        </section>
      ) : (
        <>
          <section className="card p-5 sm:p-6">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-bold text-ink/50">푼 단원</dt>
                <dd className="font-display mt-1 text-3xl font-bold">{done.length}<span className="text-base">개</span></dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/50">평균 최고 점수</dt>
                <dd className="font-display mt-1 text-3xl font-bold text-brand">{avgBest}<span className="text-base">점</span></dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/50">만점 단원</dt>
                <dd className="font-display mt-1 text-3xl font-bold">{perfect}<span className="text-base">개</span></dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/50">푼 횟수</dt>
                <dd className="font-display mt-1 text-3xl font-bold">{totalTries}<span className="text-base">번</span></dd>
              </div>
            </dl>

            <div className="mt-6 border-t-2 border-dashed border-ink/15 pt-5">
              <p className="text-sm font-bold">
                최근 7일 중 <span className="text-brand">{studyDays}일</span> 공부했어요
                {studyDays >= 5 ? " 🔥" : ""}
              </p>
              <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label="최근 7일 공부한 날">
                {week.map((d) => (
                  <li key={`${d.label}-${d.date}`} className="text-center">
                    <span
                      className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold ${
                        d.count > 0 ? "border-ink bg-mint text-white" : "border-ink/15 text-ink/40"
                      } ${d.today ? "ring-2 ring-brand/40 ring-offset-2" : ""}`}
                      aria-label={`${d.date}일 ${d.count > 0 ? `${d.count}번 풀었어요` : "기록 없음"}`}
                    >
                      {d.count > 0 ? "✓" : d.date}
                    </span>
                    <span className="mt-1 block text-[11px] text-ink/50">{d.today ? "오늘" : d.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <StampBoard units={units} groups={groups} records={records} streak={streak} first={latest} />

          <section className="mt-8">
            <h2 className="font-display text-xl font-bold">과목별 진도</h2>
            <ul className="mt-3 space-y-3">
              {progress.map((g) => (
                <li key={`${g.slug}-${g.grade}`} className="card p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold">
                      {g.subject} {g.grade}학년
                    </span>
                    <span className="text-xs text-ink/60">
                      {g.count} / {g.total}단원 · 평균 {g.avg}점
                    </span>
                  </div>
                  <div
                    className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={g.total}
                    aria-valuenow={g.count}
                    aria-label={`${g.subject} ${g.grade}학년 진도`}
                  >
                    <div className="h-full bg-brand" style={{ width: `${Math.round((g.count / g.total) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="font-display text-xl font-bold">다시 풀면 좋은 단원</h2>
            {review.length === 0 ? (
              <p className="card mt-3 p-4 text-sm text-ink/70">70점 아래인 단원이 없어요. 잘하고 있어요! 👍</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {review.map((r) => (
                  <li key={r.key}>
                    <Link
                      href={`/practice/${r.key}`}
                      className="card flex min-h-[52px] items-center justify-between gap-3 border-coral p-4 transition hover:-translate-y-0.5"
                    >
                      <span className="text-sm font-bold leading-snug">{unitLabel(r.unit)}</span>
                      <span className="shrink-0 rounded-full bg-coral/20 px-2 py-0.5 text-xs font-bold">
                        최고 {r.rec.best}점 · 다시 풀기
                      </span>
                    </Link>
                    {wrong[r.key] && (
                      <Link href={`/practice/${r.key}?retry=wrong`} className="mt-1 flex min-h-[44px] items-center justify-end gap-1 px-2 text-sm font-bold text-brand underline underline-offset-4">
                        틀린 문제만 다시 풀기 ({wrong[r.key].length})
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {recent.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-bold">최근 푼 기록</h2>
              <ol className="card mt-3 divide-y-2 divide-dashed divide-ink/10 p-0">
                {recent.map((h, i) => (
                  <li key={`${h.at}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block text-xs text-ink/50">{shortDate(h.at)}</span>
                      <Link href={`/practice/${h.k}`} className="block truncate text-sm font-bold hover:text-brand">
                        {unitLabel(units[h.k])}
                      </Link>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className={`block font-display text-lg font-bold ${h.r || h.s >= 70 ? "text-brand" : "text-coral"}`}>{h.r ? "오답 복습" : `${h.s}점`}</span>
                      {h.n > 0 && (
                        <span className="block text-[11px] text-ink/50">
                          {h.n}문항 중 {h.c}개
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="card mt-8 border-brand/30 bg-brand/5 p-5">
            <p className="font-bold">보호자에게 보내기</p>
            <p className="mt-1 text-sm text-ink/60">
              푼 단원·점수 요약을 메시지로 보낼 수 있어요. 서버에 올라가지 않고, 보내는 사람이 고른 곳으로만 전달돼요.
            </p>
            <button type="button" onClick={shareSummary} className="card mt-3 min-h-[48px] bg-brand px-5 font-bold text-white">
              📤 공부 기록 보내기
            </button>
            {shareMsg && (
              <p className="mt-2 text-xs text-ink/60" role="status">
                {shareMsg}
              </p>
            )}
          </section>

        </>
      )}
      {(done.length > 0 || daily.length > 0) && (
        <div className="mt-8 text-center">
          {confirmClear ? (
            <div className="card inline-flex flex-col items-center gap-3 p-4 sm:flex-row">
              <span className="text-sm font-bold">이 기기의 공부 기록을 모두 지울까요? 되돌릴 수 없어요.</span>
              <span className="flex gap-2">
                <button type="button" onClick={clearAll} className="card min-h-[44px] bg-coral px-4 text-sm font-bold text-white">
                  기록 지우기
                </button>
                <button type="button" onClick={() => setConfirmClear(false)} className="card min-h-[44px] bg-white px-4 text-sm font-bold">
                  그대로 두기
                </button>
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs font-bold text-ink/40 underline underline-offset-4 hover:text-coral"
            >
              이 기기의 기록 지우기
            </button>
          )}
        </div>
      )}
    </main>
    <div className="hidden md:block">
      <SiteFooter />
    </div>
    </>
  );
}
