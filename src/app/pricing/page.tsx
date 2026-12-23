import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter, { COMPANY } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "멤버십 안내 — 단평GO",
  description: "단평GO 무료 플랜과 Pro 월·연 멤버십, 학교 라이선스의 기능과 가격, 결제·해지 방법을 안내합니다.",
};

// 가격 기준: docs/PHASE2-5_지시서.md 2-A-1 (Free 0원 / Pro 월 4,900원·연 39,000원 / 학교 별도 협의)
const PRO_MONTH = 4900;
const PRO_YEAR = 39000;
const YEAR_DISCOUNT = Math.round((1 - PRO_YEAR / (PRO_MONTH * 12)) * 100); // 34
const won = (n: number) => `${n.toLocaleString()}원`;
// Pro AI 생성 월 상한 (20문항 생성 1회 원가 약 310원 기준, 2026-12-23 점검 결과보고 8절)
const PRO_AI_MONTHLY = 60;

const ROWS: [string, string, string, string][] = [
  ["AI 문항 생성 (1회 최대 20문항)", "월 8회", `월 ${PRO_AI_MONTHLY}회`, "협의"],
  ["평가 저장", "최근 5개", "제한 없음", "제한 없음"],
  ["자동 채점·기본 리포트", "✓", "✓", "✓"],
  ["PDF·Excel 내보내기", "✓", "✓", "✓"],
  ["누적 성장 리포트", "—", "출시 예정", "출시 예정"],
  ["오답 기반 보충 문항", "—", "출시 예정", "출시 예정"],
  ["동학년 평가 공유", "—", "출시 예정", "출시 예정"],
  ["학교 로고 넣은 내보내기", "—", "출시 예정", "출시 예정"],
];

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-12">
        <nav className="mb-10 hidden md:flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-bold text-brandink">
            단평<span className="text-coral">GO</span>
          </Link>
          <Link href="/" className="text-sm font-bold text-brand">
            ← 홈으로
          </Link>
        </nav>

        <header className="text-center">
          <h1 className="font-display text-4xl font-bold sm:text-5xl">멤버십 안내</h1>
          <p className="mx-auto mt-3 max-w-xl text-ink/60">
            기본 기능은 계속 무료예요. 더 많이 만들고 오래 보관하고 싶은 선생님은 Pro 멤버십을 선택할 수 있어요.
          </p>
          <p className="mx-auto mt-5 inline-block rounded-2xl border-2 border-ink bg-mint/30 px-4 py-2 text-sm font-bold">
            🎉 지금은 오픈 베타 기간이라 모든 기능을 무료로 쓸 수 있어요. 아래 가격과 한도는 정식 전환 때 적용할
            예정이며, 유료 결제를 시작하기 30일 전에 미리 알려 드려요.
          </p>
        </header>

        <section className="mt-12 grid gap-5 md:grid-cols-3" aria-label="플랜 비교">
          {/* Free */}
          <article className="card flex flex-col p-6">
            <h2 className="font-display text-2xl font-bold">Free</h2>
            <p className="mt-1 text-sm text-ink/60">처음 써 보는 선생님</p>
            <p className="font-display mt-5 text-4xl font-bold">0원</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-ink/80">
              <li>✓ AI 문항 생성 월 8회</li>
              <li>✓ 평가 최근 5개 저장</li>
              <li>✓ 자동 채점·기본 리포트</li>
              <li>✓ PDF·Excel 내보내기</li>
            </ul>
            <Link href="/teacher" className="card mt-6 block bg-white px-4 py-3 text-center font-bold">
              무료로 시작하기
            </Link>
          </article>

          {/* Pro */}
          <article className="card relative flex flex-col border-brand p-6 ring-4 ring-brand/15">
            <span className="absolute -top-3 right-5 rounded-full border-2 border-ink bg-sun px-3 py-0.5 text-xs font-bold">
              추천
            </span>
            <h2 className="font-display text-2xl font-bold text-brand">Pro</h2>
            <p className="mt-1 text-sm text-ink/60">매 단원 평가를 만드는 선생님</p>
            <p className="mt-3 text-xs font-bold text-coral">정식 전환 시 적용 예정 가격</p>
            <div className="mt-2 space-y-3">
              <div>
                <p className="text-xs font-bold text-ink/50">월 멤버십</p>
                <p className="font-display text-4xl font-bold">
                  {won(PRO_MONTH)}
                  <span className="text-base font-medium text-ink/50"> / 월</span>
                </p>
                <p className="text-xs text-ink/50">매월 결제일에 자동 결제 · 언제든 해지</p>
              </div>
              <div className="rounded-xl border-2 border-dashed border-brand/40 bg-brand/5 p-3">
                <p className="text-xs font-bold text-brand">연 멤버십 · 약 {YEAR_DISCOUNT}% 할인</p>
                <p className="font-display text-2xl font-bold">
                  {won(PRO_YEAR)}
                  <span className="text-sm font-medium text-ink/50"> / 년</span>
                </p>
                <p className="text-xs text-ink/50">
                  1회 결제 · 자동 갱신 없음 (월 {won(Math.round(PRO_YEAR / 12 / 10) * 10)} 꼴)
                </p>
              </div>
            </div>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-ink/80">
              <li>✓ AI 문항 생성 월 {PRO_AI_MONTHLY}회</li>
              <li>✓ 평가 저장 개수 제한 없음</li>
              <li className="text-ink/50">· 누적 성장 리포트 (출시 예정)</li>
              <li className="text-ink/50">· 동학년 평가 공유 (출시 예정)</li>
              <li className="text-ink/50">· 학교 로고 넣은 내보내기 (출시 예정)</li>
            </ul>
            <span
              aria-disabled="true"
              className="mt-6 block rounded-[14px] border-2 border-ink/30 bg-ink/5 px-4 py-3 text-center font-bold text-ink/50"
            >
              정식 전환 때 결제 시작
            </span>
          </article>

          {/* 학교 */}
          <article className="card flex flex-col p-6">
            <h2 className="font-display text-2xl font-bold">학교 라이선스</h2>
            <p className="mt-1 text-sm text-ink/60">학년·학교 단위 도입</p>
            <p className="font-display mt-5 text-3xl font-bold">별도 협의</p>
            <p className="text-xs text-ink/50">연간 계약 · 견적서·세금계산서 발행</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-ink/80">
              <li>✓ Pro 기능 전체</li>
              <li>✓ 학교 규모에 맞춘 AI 생성 한도</li>
              <li>✓ 도입 안내·연수 지원</li>
            </ul>
            <a
              href={`mailto:${COMPANY.email}?subject=${encodeURIComponent("[단평GO] 학교 라이선스 도입 문의")}`}
              className="card mt-6 block bg-white px-4 py-3 text-center font-bold"
            >
              도입 문의하기
            </a>
          </article>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">기능 비교</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr>
                  {["기능", "Free", "Pro", "학교"].map((h) => (
                    <th key={h} className="border-2 border-ink bg-ink/5 px-3 py-2 text-left font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      <td key={i} className={`border-2 border-ink px-3 py-2 ${i === 0 ? "font-bold" : "text-ink/80"}`}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">결제·해지 안내</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              ["결제 방법", "신용·체크카드와 간편결제로 결제해요. 정식 전환 때 결제 화면에서 쓸 수 있는 수단을 안내해 드려요."],
              ["월 멤버십", `매월 같은 날 ${won(PRO_MONTH)}이 자동 결제돼요. 결제 전 안내 방법은 결제를 시작할 때 함께 알려 드려요.`],
              ["연 멤버십", `${won(PRO_YEAR)}을 한 번 결제하고 365일 동안 써요. 자동으로 다시 결제되지 않아요.`],
              ["해지", "언제든 해지할 수 있어요. 해지 방법은 결제를 시작할 때 안내해 드려요. 월 멤버십은 이미 결제한 기간이 끝날 때까지 Pro로 쓸 수 있어요."],
              ["Free로 바뀌면", "만든 평가와 결과는 지우지 않아요. 다만 새 평가 저장에 5개 제한과 AI 생성 월 8회 한도가 다시 적용돼요."],
              ["환불", "결제 후 7일 이내이고 Pro 기능을 쓰지 않았다면 전액 환불해요. 자세한 기준은 결제·환불 정책을 확인해 주세요."],
            ].map(([t, d]) => (
              <div key={t} className="card p-4">
                <dt className="font-bold">{t}</dt>
                <dd className="mt-1 text-sm text-ink/70">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-ink/60">
            표시한 가격은 부가가치세를 포함한 금액이에요.{" "}
            <Link href="/refund" className="font-bold text-brand underline underline-offset-4">
              결제·환불 정책 전체 보기
            </Link>
          </p>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">자주 묻는 질문</h2>
          <div className="mt-4 space-y-3">
            {[
              ["베타 기간에 만든 평가는 어떻게 되나요?", "모두 그대로 남아요. 정식 전환 뒤에도 지우지 않아요."],
              ["학생이나 학부모도 결제해야 하나요?", "아니요. 학생 응시와 공개 문제 풀기, 내 공부 기록은 모두 무료이고 결제를 받지 않아요."],
              [`Pro는 왜 AI 생성이 월 ${PRO_AI_MONTHLY}회인가요?`, `한 번에 최대 20문항을 만들고 검수까지 하므로, 월 ${PRO_AI_MONTHLY}회면 20문항 평가를 매주 여러 번 만들 수 있어요. 더 필요하면 학교 라이선스로 문의해 주세요.`],
              ["학교 예산으로 결제할 수 있나요?", "학교 라이선스는 견적서와 세금계산서를 발행해 드려요. 도입 문의로 연락해 주세요."],
            ].map(([q, a]) => (
              <details key={q} className="card p-4">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-2 text-sm text-ink/70">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
