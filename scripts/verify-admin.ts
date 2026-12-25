/** 관리자 판정과 한국 시간 날짜 계산 검증 (DB 접촉 없음): npm run verify:admin */
import { isAdminAccount, isFixedAdmin } from "../src/lib/admin-access";
import { kstDay, kstDayStart, kstDays } from "../src/lib/kst";

let failed = 0;
function same(name: string, got: unknown, want: unknown) {
  if (JSON.stringify(got) === JSON.stringify(want)) return console.log(`PASS ${name}`);
  failed++;
  console.error(`FAIL ${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
}
const env = " Boss@example.com, second@example.com ,";
const who = (role: string | null, email: string | null, emailVerified: boolean, raw = env) => isAdminAccount({ role, email, emailVerified }, raw);
same("DB 관리자", who("ADMIN", null, false), true);
same("일반 교사", who("TEACHER", "a@example.com", true), false);
same("환경변수 관리자 (대소문자 무시)", who(null, "boss@EXAMPLE.com", true), true);
same("인증 안 된 이메일은 거절", who("TEACHER", "boss@example.com", false), false);
same("이메일 일부만 같으면 거절", who("TEACHER", "oss@example.com", true), false);
same("환경변수가 비면 아무도 아님", who("TEACHER", "", true, ""), false);
same("이메일 없음", isFixedAdmin(null, env), false);

const d = (s: string) => new Date(s);
same("한국 자정 직전", kstDay(d("2026-12-31T14:59:59Z")), "2026-12-31");
same("한국 자정", kstDay(d("2026-12-31T15:00:00Z")), "2027-01-01");
same("오전 9시 전에도 오늘은 자정부터", kstDayStart(0, d("2026-12-31T20:00:00Z")), "2026-12-31T15:00:00.000Z");
same("7일 시작", kstDayStart(6, d("2027-01-03T03:00:00Z")), "2026-12-27T15:00:00.000Z");
same("날짜 목록", kstDays(3, d("2026-12-31T15:00:00Z")), ["2026-12-30", "2026-12-31", "2027-01-01"]);
if (failed) process.exit(1);
