import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Image
        src="/images/notfound.jpg"
        alt="길을 잃은 종이비행기 일러스트"
        width={560}
        height={560}
        priority
        className="h-44 w-44 rounded-2xl"
      />
      <div className="font-display mt-2 text-6xl font-bold text-brand select-none">404</div>
      <h1 className="font-display mt-4 text-3xl font-bold text-ink">
        페이지를 찾을 수 없어요
      </h1>
      <p className="mt-3 text-ink/60 max-w-xs">
        주소가 잘못됐거나 삭제된 페이지예요.
        <br />
        아래 버튼으로 돌아가세요.
      </p>

      {/* 노트 찢어진 선 느낌 */}
      <div className="my-8 w-48 border-t-2 border-dashed border-ink/20" />

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="card px-6 py-3 font-bold text-ink transition hover:-translate-y-0.5"
        >
          홈으로
        </Link>
        <Link
          href="/practice"
          className="card bg-mint/40 px-6 py-3 font-bold text-ink transition hover:-translate-y-0.5"
        >
          공개 문제 풀기
        </Link>
        <Link
          href="/play"
          className="card bg-coral px-6 py-3 font-bold text-white transition hover:-translate-y-0.5"
        >
          응시하기
        </Link>
      </div>
    </main>
  );
}
