import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { GeneratePreview, ReportPreview, SharePreview } from "@/components/ProductPreviews";
import { Emoji3D } from "@/components/Emoji3D";
import MobileHome from "@/components/MobileHome";
import { pageMeta } from "@/lib/page-meta";
import { getPublicStats, type PublicStats } from "@/lib/public-stats";
import { SUBJECT_NAMES } from "@/lib/curriculum";
import { getPracticeIndex, practiceTotal, SUBJECT_SLUG } from "@/lib/practice-bank";

// 사회적 증거 숫자는 DB 집계 — 1시간 단위로만 다시 계산
export const revalidate = 3600;

export const metadata: Metadata = pageMeta("/");

// ── 베타 교사 후기 ──────────────────────────────────────────
// ⚠️ 실제 교사에게 받은, 게재 동의를 받은 후기만 넣는다 (지어낸 후기 금지).
// 비어 있으면 후기 카드는 숨겨지고 이용 숫자만 표시된다.
// 예: { quote: "…", author: "서울 ○○초 3학년 담임" }
const TESTIMONIALS: { quote: string; author: string }[] = [];

// ── 차별점 데이터 ─────────────────────────────────────────
const FEATURES = [
  {
    icon: "📐",
    title: "2022 개정 교육과정 기준",
    desc: "수학(3~4학년)·국어·영어(3~6학년) 단원 학습 목표에 맞춰 문항이 생성됩니다.",
  },
  {
    icon: "🔍",
    title: "AI 자기검산 탑재",
    desc: "생성 후 AI가 정답을 직접 다시 풀어 오류를 걸러냅니다. 나눗셈 나머지 오류도 자동 차단.",
  },
  {
    icon: "👤",
    title: "학생 로그인 불필요",
    desc: "학생은 시험 코드와 이름(또는 출석번호)만 입력하면 바로 응시. 계정 만들 필요 없습니다.",
  },
  {
    icon: "📊",
    title: "즉시 채점·분석 리포트",
    desc: "제출 즉시 문항별 정답률, 취약 문항 하이라이트. PDF·Excel 내보내기 지원.",
  },
  {
    icon: "✏️",
    title: "생성 후 직접 편집 가능",
    desc: "AI 초안을 그대로 쓰거나, 문항 삭제·수정 후 저장. 교사가 최종 검수합니다.",
  },
  {
    icon: "📚",
    title: "선생님 없이도 바로 연습",
    desc: "학생·학부모는 가입이나 코드 없이 공개 문제를 단원별로 풀고, 바로 채점과 해설을 확인할 수 있어요.",
  },
  {
    icon: "📱",
    title: "태블릿·폰 응시 최적화",
    desc: "학생은 PC 없이 태블릿이나 스마트폰으로 응시할 수 있습니다.",
  },
];

// ── A4 단원평가의 현장 비용 ─────────────────────────────────
const PAINS = [
  {
    icon: "🖨️",
    title: "출력하고, 나눠 주고, 걷고",
    desc: "문항 편집부터 인쇄·배부·회수까지 전부 선생님 몫이에요.",
  },
  {
    icon: "✍️",
    title: "한 장씩 손으로 채점",
    desc: "반 전체 시험지를 넘기며 채점하고, 점수를 다시 옮겨 적어요.",
  },
  {
    icon: "😥",
    title: "혹시 잘못 채점했을까",
    desc: "한 문제만 틀리게 채점해도 학부모 문의로 이어져요. 그래서 더 오래 확인하게 되죠.",
  },
];

const STEPS = [
  {
    step: "1",
    emoji: "✨",
    title: "AI로 문항 생성",
    desc: "단원·난이도·문항 수를 고르면 AI가 객관식·단답형 초안을 만들어요. 생성 후 수정·삭제도 자유롭습니다.",
    detail: "보통 30초~2분 소요",
  },
  {
    step: "2",
    emoji: "🔗",
    title: "링크·코드로 배포",
    desc: "테스트를 저장하면 공유 링크와 코드가 생성돼요. 학생에게 카톡·알림장으로 전달하면 끝.",
    detail: "학생은 로그인 없이 응시",
  },
  {
    step: "3",
    emoji: "📊",
    title: "자동 채점·분석",
    desc: "학생이 제출하면 즉시 채점됩니다. 문항별 정답률, 학생별 점수를 한눈에 확인하고 리포트를 내보내세요.",
    detail: "PDF·Excel 다운로드",
  },
];

const STEP_PREVIEWS = [GeneratePreview, SharePreview, ReportPreview];

export default async function Home() {
  const stats = await getPublicStats();
  const practiceCount = practiceTotal(); // 정적 데이터 — DB 조회 아님
  const index = getPracticeIndex();
  const unitNames: Record<string, string> = {};
  for (const subject of SUBJECT_NAMES)
    for (const [grade, units] of Object.entries(index[subject]))
      for (const u of units)
        unitNames[`${SUBJECT_SLUG[subject]}/${grade}/${u.term}-${u.order}`] = `${subject} ${grade}학년 · ${u.name}`;
  return (
    <div className="md:min-h-screen">
      {/* 폰에서는 앱 홈, 태블릿·PC 에서는 아래 소개 페이지 */}
      <MobileHome
        total={practiceCount}
        unitNames={unitNames}
        steps={STEPS.map((s, i) => {
          const Preview = STEP_PREVIEWS[i];
          return { title: `${s.step}. ${s.title}`, desc: s.desc, preview: <Preview /> };
        })}
      />

      <div className="hidden md:block">
      {/* ── 로그인 — 나머지 메뉴는 왼쪽 퀵메뉴에 있다 ── */}
      <header className="mx-auto flex max-w-5xl items-center justify-end gap-3 px-6 py-5">
        <Link href="/sign-up" className="px-2 py-2 text-sm font-bold text-ink/60 transition hover:text-ink">
          회원가입
        </Link>
        <Link href="/teacher" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-95">
          교사 로그인
        </Link>
      </header>

      {/* ── 히어로 ── */}
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-12 text-center sm:pt-20">
        {/* 배지 */}
        <span className="inline-block rounded-full border-2 border-brand/30 bg-brand/5 px-4 py-1 text-sm font-bold text-brand">
          초등 수학·국어·영어 · 2022 개정 교육과정
        </span>

        <h1 className="font-display mt-6 text-5xl font-bold leading-tight sm:text-6xl md:text-7xl">
          초등 단원평가,
          <br />
          <span className="scribble-underline">AI로 5분 컷!</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-ink/70 sm:text-xl">
          단원만 고르면 AI가 문항을 만들고, 학생은 코드로 응시하고, 결과는 즉시 분석돼요.
          <br className="hidden sm:block" />
          <span className="font-bold text-ink">출제부터 분석까지 — 교사 혼자서 5분.</span>
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/teacher"
            className="card bg-brand px-8 py-4 text-lg font-bold text-white transition hover:-translate-y-1 active:translate-y-0"
          >
            👩‍🏫 교사로 시작하기 — 무료
          </Link>
          <Link
            href="/demo"
            className="card bg-sun/40 px-8 py-4 text-lg font-bold transition hover:-translate-y-1 active:translate-y-0"
          >
            ✨ 샘플 문항 보기
          </Link>
          <Link
            href="/play"
            className="card bg-white px-8 py-4 text-lg font-bold transition hover:-translate-y-1 active:translate-y-0"
          >
            ✏️ 학생 — 코드로 응시
          </Link>
        </div>

        <p className="mt-4 text-sm text-ink/40">
          가입 전 샘플 문항 미리보기 가능 · 학생은 코드+이름(또는 출석번호)만으로 응시
        </p>

        {/* 선생님 코드 없이 학생·학부모가 바로 들어오는 입구 — /practice (정적 문제, DB 미사용) */}
        <Link
          href="/practice"
          className="card mx-auto mt-8 flex max-w-xl flex-col items-center gap-1 border-2 border-mint bg-mint/20 px-6 py-4 text-center transition hover:-translate-y-1 sm:flex-row sm:justify-between sm:text-left"
        >
          <span>
            <span className="block text-lg font-bold">📚 선생님 없이 바로 풀어보기</span>
            <span className="block text-sm text-ink/60">
              3~6학년 수학·국어·영어 {practiceCount.toLocaleString()}문항 · 가입·코드 없이 즉시 채점과 해설
            </span>
          </span>
          <span className="shrink-0 font-bold text-brand">문제 고르기 →</span>
        </Link>
        <Link
          href="/daily"
          className="card mx-auto mt-4 flex max-w-xl flex-col items-center gap-1 bg-sun/30 px-6 py-4 text-center transition hover:-translate-y-1 sm:flex-row sm:justify-between sm:text-left"
        >
          <span>
            <span className="block text-lg font-bold"><Emoji3D e="📅" className="mr-1 h-9 w-9" /> 오늘의 5문제</span>
            <span className="block text-sm text-ink/70">학년만 고르면 매일 새로운 문제가 나와요</span>
          </span>
          <span className="shrink-0 font-bold text-brand">오늘 문제 풀기 →</span>
        </Link>
        <Link
          href="/review"
          className="card mx-auto mt-4 flex max-w-xl flex-col items-center gap-1 bg-mint/20 px-6 py-4 text-center transition hover:-translate-y-1 sm:flex-row sm:justify-between sm:text-left"
        >
          <span>
            <span className="block text-lg font-bold"><Emoji3D e="🎒" className="mr-1 h-9 w-9" /> 지난 학년 총정리</span>
            <span className="block text-sm text-ink/70">새 학년 전에 20문제로 약한 단원을 찾아요</span>
          </span>
          <span className="shrink-0 font-bold text-brand">총정리 하기 →</span>
        </Link>
        <Link
          href="/escape"
          className="card mx-auto mt-4 flex max-w-xl flex-col items-center gap-1 bg-indigo-900 px-6 py-4 text-center text-white transition hover:-translate-y-1 sm:flex-row sm:justify-between sm:text-left"
        >
          <span>
            <span className="block text-lg font-bold"><Emoji3D e="🗝️" className="mr-1 h-9 w-9" /> 학년별 방탈출 게임 <span className="ml-1 rounded-full bg-sun px-2 py-0.5 text-xs text-ink">NEW</span></span>
            <span className="block text-sm text-white/85">문제를 풀어 단서를 모으고 마지막 문을 열어요</span>
          </span>
          <span className="shrink-0 font-bold text-sun">탈출하러 가기 →</span>
        </Link>

        <div className="mt-8 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-mint/30 px-4 py-1.5 text-sm font-bold">
            🎉 오픈 베타 — 무료 사용 중
          </span>
        </div>
        <p className="mx-auto mt-2 max-w-md text-xs text-ink/40">
          기본 기능은 정식 전환 후에도 계속 무료입니다.{" "}
          <Link href="/pricing" className="font-bold underline underline-offset-2 hover:text-brand">
            멤버십 안내
          </Link>
        </p>

        {/* 히어로 장면 — 젠스파크 생성 이미지(2026-12-22) */}
        <figure className="card mx-auto mt-12 max-w-4xl overflow-hidden">
          <Image
            src="/images/scenes/classroom-tablet.jpg"
            alt="교실에서 학생들이 태블릿으로 단원평가를 풀고 있는 모습"
            width={1200}
            height={678}
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="h-auto w-full"
          />
        </figure>
      </section>

      {/* ── 현장 실태: A4 단원평가의 비용 (확장기획서 2.3절) ── */}
      {/* 통계로 확인된 수치가 아니라 현장 보고 기반이므로 숫자 없이 서술형으로만 쓴다 */}
      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
          아직 단원평가, A4로 보고 계신가요?
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {PAINS.map((p) => (
            <div key={p.title} className="rounded-2xl border-2 border-dashed border-ink/20 bg-white/70 p-5">
              <span className="text-3xl">{p.icon}</span>
              <h3 className="mt-2 font-bold">{p.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/60">{p.desc}</p>
            </div>
          ))}
        </div>
        <figure className="card mx-auto mt-8 max-w-3xl overflow-hidden">
          <Image
            src="/images/scenes/paper-vs-tablet.jpg"
            alt="흩어진 종이 시험지와 정돈된 책상 위 태블릿을 나란히 비교한 장면"
            width={1200}
            height={678}
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full"
          />
        </figure>
        <p className="mt-8 text-center text-lg font-bold">
          단평GO에는 출력·회수·채점이 없어요.{" "}
          <span className="scribble-underline">선생님은 검수만 하세요.</span>
        </p>
      </section>

      {/* ── 3단계 흐름 ── */}
      <section className="bg-white/60 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
            이렇게 쓰면 돼요
          </h2>
          <p className="mt-3 text-center text-ink/60">처음 쓰는 선생님도 5분이면 첫 평가를 만들 수 있어요.</p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => {
              const Preview = STEP_PREVIEWS[i];
              return (
              <div key={s.step} className="card flex flex-col p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white shrink-0">
                    {s.step}
                  </span>
                  <span className="text-2xl">{s.emoji}</span>
                </div>
                <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-ink/70 leading-relaxed">{s.desc}</p>
                <p className="mt-3 text-xs font-bold text-brand/70 border-t border-ink/10 pt-3">{s.detail}</p>
                <div className="mt-4 flex-1">
                  <Preview />
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 차별점 6개 ── */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
          왜 단평GO인가요?
        </h2>
        <p className="mt-3 text-center text-ink/60">
          실제로 작동하는 것만 적었어요.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5 flex gap-4">
              <span className="text-3xl shrink-0 mt-0.5">{f.icon}</span>
              <div>
                <h3 className="font-bold text-base">{f.title}</h3>
                <p className="mt-1 text-sm text-ink/60 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 집에서 복습 (공개 문제) ── */}
      <section className="bg-mint/10 py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-6 md:grid-cols-2">
          <figure className="card overflow-hidden">
            <Image
              src="/images/scenes/home-review.jpg"
              alt="집에서 보호자와 아이가 태블릿으로 문제를 함께 풀어 보는 모습"
              width={1200}
              height={678}
              sizes="(max-width: 768px) 100vw, 480px"
              className="h-auto w-full"
            />
          </figure>
          <div>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">집에서도 단원별로 복습해요</h2>
            <p className="mt-4 leading-relaxed text-ink/70">
              선생님 코드가 없어도 괜찮아요. 수학·국어·영어 {practiceCount.toLocaleString()}문항을 단원과 난이도별로
              골라 풀고, 답을 고르는 즉시 정답과 해설을 확인할 수 있어요. 틀린 문제만 모아 다시 풀 수도 있어요.
            </p>
            <ul className="mt-4 space-y-1 text-sm font-bold text-ink/70">
              <li>✅ 가입·로그인 없이 바로 시작</li>
              <li>✅ 쉬움·보통·어려움 난이도 선택</li>
              <li>✅ 푼 기록은 이 기기에만 저장</li>
            </ul>
            <Link
              href="/practice"
              className="card mt-6 inline-block bg-brand px-6 py-3 font-bold text-white transition hover:-translate-y-1"
            >
              📚 공개 문제 풀러 가기
            </Link>
          </div>
        </div>
      </section>

      </div>

      {/* ── 사회적 증거 ── */}
      <SocialProof stats={stats} />

      {/* ── 하단 CTA ── */}
      <section className="hidden border-t-2 border-ink/10 bg-brand px-6 py-16 text-center md:block">
        <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
          지금 바로 첫 단원평가를 만들어보세요
        </h2>
        <p className="mt-3 text-white/80">
          무료 · 가입 즉시 사용 · 별도 설치 없음
        </p>
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/teacher"
            className="card bg-white px-8 py-4 text-lg font-bold text-brand transition hover:-translate-y-1"
          >
            👩‍🏫 교사로 시작하기
          </Link>
          <Link
            href="/play"
            className="rounded-xl border-2 border-white/50 px-8 py-4 text-lg font-bold text-white transition hover:-translate-y-1"
          >
            ✏️ 학생 응시하기
          </Link>
        </div>
        <p className="mt-6 text-sm text-white/80">
          코드가 없다면{" "}
          <Link href="/practice" className="font-bold text-white underline underline-offset-4">
            공개 문제 바로 풀어보기 →
          </Link>
        </p>
      </section>

      {/* ── 푸터 (운영사 정보) ── */}
      <SiteFooter />
    </div>
  );
}

function SocialProof({ stats }: { stats: PublicStats | null }) {
  if (!stats && TESTIMONIALS.length === 0) return null;
  return (
    <section className="bg-white/60 py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
          선생님들이 이미 쓰고 있어요
        </h2>

        {stats && (
          <dl className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-3 text-center">
            {[
              ["평가를 배포한 선생님", stats.teachers, "명"],
              ["학생 응시", stats.submissions, "회"],
              ["만들어진 평가", stats.tests, "개"],
            ].map(([label, value, unit]) => (
              <div key={label} className="card px-2 py-4">
                <dd className="font-display text-3xl font-bold text-brand sm:text-4xl tabular-nums">
                  {Number(value).toLocaleString("ko-KR")}
                  <span className="ml-0.5 text-base text-ink/60">{unit}</span>
                </dd>
                <dt className="mt-1 text-xs font-bold text-ink/60 sm:text-sm">{label}</dt>
              </div>
            ))}
          </dl>
        )}

        {TESTIMONIALS.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.author} className="card p-5">
                <p className="leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-3 text-sm font-bold text-ink/50">— {t.author}</footer>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
