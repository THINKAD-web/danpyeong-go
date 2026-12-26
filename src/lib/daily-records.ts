// 오늘의 5문제 기록 — 이 기기에만 저장한다. 형제자매가 함께 써도 섞이지 않게 학년별로 나눈다.
export type DailyDone = { c: number; n: number; at: string };
export type DailyData = { grade: number | null; days: Record<string, DailyDone> };

export const DAILY_KEY = "dpg-daily-v1";
/** 못 푼 문제를 며칠 전 것까지 풀 수 있나 */
export const DAILY_BACK = 7;
export const dailyId = (grade: number, day: string) => `${grade}:${day}`;

export function readDaily(): DailyData {
  try {
    const v = JSON.parse(window.localStorage.getItem(DAILY_KEY) ?? "null");
    const days = v && typeof v.days === "object" && v.days ? (v.days as Record<string, DailyDone>) : {};
    return { grade: typeof v?.grade === "number" ? v.grade : null, days: Object.fromEntries(Object.entries(days).filter(([, d]) => d && typeof d.at === "string")) };
  } catch {
    return { grade: null, days: {} };
  }
}

function write(data: DailyData): DailyData {
  try {
    window.localStorage.setItem(DAILY_KEY, JSON.stringify(data));
  } catch {
    // 저장할 수 없어도 문제는 풀 수 있다
  }
  return data;
}

export const saveDailyGrade = (grade: number) => write({ ...readDaily(), grade });

/** day 는 문제의 날짜, at 은 실제로 푼 시각 — 이어서 공부한 날은 at 으로 센다. 하루 첫 결과만 남긴다 (다시 풀어도 바뀌지 않음) */
export function saveDailyDone(grade: number, day: string, c: number, n: number): DailyData {
  const data = readDaily();
  const id = dailyId(grade, day);
  if (data.days[id]) return data;
  return write({ grade, days: { ...data.days, [id]: { c, n, at: new Date().toISOString() } } });
}
