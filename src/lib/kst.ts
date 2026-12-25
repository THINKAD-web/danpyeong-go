// 날짜 계산은 서버 시간대(Vercel 은 UTC)가 아니라 한국 시간 기준으로 한다
const DAY = 24 * 60 * 60 * 1000;
const OFFSET = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 YYYY-MM-DD */
export function kstDay(date: Date = new Date()): string {
  return new Date(date.getTime() + OFFSET).toISOString().slice(0, 10);
}

/** 한국 시간 자정. daysAgo=6 이면 오늘을 포함한 7일의 시작 */
export function kstDayStart(daysAgo = 0, now: Date = new Date()): Date {
  return new Date(Date.parse(`${kstDay(now)}T00:00:00+09:00`) - daysAgo * DAY);
}

/** 오늘까지 n일의 날짜 목록 (오래된 날부터) */
export function kstDays(n: number, now: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => kstDay(kstDayStart(n - 1 - i, now)));
}
