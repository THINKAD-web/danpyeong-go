import Link from "next/link";
import { TeacherUserMenu } from "./TeacherUserMenu";

export function AdminNoAccess() {
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <TeacherUserMenu />
      <h1 className="font-display text-3xl font-bold">관리자만 볼 수 있어요</h1>
      <p className="text-ink/70">지금 로그인한 계정에는 관리자 권한이 없어요. 다른 계정이 관리자라면 위 프로필을 눌러 로그아웃한 뒤 다시 로그인해 주세요.</p>
      <Link href="/teacher" className="card bg-brand px-5 py-3 font-bold text-white">내 단원평가로 가기</Link>
    </main>
  );
}
