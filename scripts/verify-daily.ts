/** 오늘의 5문제·문제 신고 검증: npm run verify:daily */
import { existsSync } from "fs";
import { DAILY_GRADES, dailySet } from "../src/lib/daily";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { allPracticeParams, findPracticeItem, getUnitItems, subjectFromSlug } from "../src/lib/practice-bank";
import { withFigure, type Pt } from "../src/lib/question-figure";

let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 86_400_000).toISOString().slice(0, 10));

for (const g of DAILY_GRADES) {
  const year = days("2026-12-26", 400).map((d) => ({ d, set: dailySet(g, d) }));
  check(`${g}학년 400일: 날마다 서로 다른 5문제, 보기 4개에 정답 하나`, year.every(({ set }) => new Set(set.map((q) => q.id)).size === 5 && set.every((q) => new Set(q.choices).size === 4 && q.choices.includes(q.answer))));
  const term1 = year.filter(({ d }) => d.slice(5, 7) >= "03" && d.slice(5, 7) <= "08");
  check(`${g}학년 3~8월에는 1학기 문제만`, term1.length > 100 && term1.every(({ set }) => set.every((q) => q.unitKey.split("/")[2].startsWith("1-"))));
  const winter = days("2026-12-26", g === 5 ? 60 : 65).flatMap((d) => dailySet(g, d).map((q) => q.id));
  check(`${g}학년 겨울방학 두 달 동안 겹치는 문제 없음`, new Set(winter).size === winter.length, winter.length - new Set(winter).size);
  check(`${g}학년 같은 날은 늘 같은 문제`, JSON.stringify(dailySet(g, "2027-01-05")) === JSON.stringify(dailySet(g, "2027-01-05")));
  check(`${g}학년 신고할 문항을 찾을 수 있음`, year.slice(0, 60).every(({ set }) => set.every((q) => findPracticeItem(q.id)?.unitKey === q.unitKey)));
}
check("없는 문항은 신고할 수 없음", ["", "math-3-1-2-p999", "math-9-1-1-p1", "math-3-1-99-p1", "x'; drop", "math-3-1-2-p1 "].every((id) => findPracticeItem(id) === null));
check("그림 파일", ["📅", "🔥", "⭐", "🏆"].every((e) => existsSync(`public${emoji3dSrc(e)}`)));

// 문제 그림: 그려진 점을 다시 재서 글에 적힌 각도·길이와 맞는지 본다
const figs = allPracticeParams().flatMap((p) => {
  const [t, o] = p.unit.split("-").map(Number);
  return getUnitItems(subjectFromSlug(p.subject)!, Number(p.grade), t, o);
}).map((q) => ({ q, ...withFigure(q.id, q.stem) })).filter((x) => x.figure);
const deg = (v: Pt, a: Pt, b: Pt) => {
  const [x1, y1, x2, y2] = [a[0] - v[0], a[1] - v[1], b[0] - v[0], b[1] - v[1]];
  return (Math.atan2(Math.abs(x1 * y2 - x2 * y1), x1 * x2 + y1 * y2) * 180) / Math.PI;
};
const labels = (x: (typeof figs)[number]) => (x.figure!.kind === "table" ? x.figure!.rows.flat() : x.figure!.shapes.flatMap((s) => (s.t === "text" ? [s.s] : [])));
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const bad = (f: (x: (typeof figs)[number]) => boolean) => figs.filter(f).map((x) => x.q.id);
const none = (name: string, ids: string[]) => check(name, ids.length === 0, ids);

check(`그림이 있는 문제 ${figs.length}개`, figs.length >= 180);
none("그림의 단위 붙은 숫자는 모두 문제 글에 있음", bad((x) => labels(x).some((s) => /(cm|°)$/.test(s) && !x.q.stem.includes(s))));
none("그림에 정답이 적혀 있지 않음", bad((x) => /\d/.test(x.q.answer) && labels(x).includes(x.q.answer) && !x.q.stem.includes(x.q.answer)));
none("좌표가 모두 그림 칸 안", bad((x) => x.figure!.kind === "draw" && x.figure!.shapes.some((s) => (s.t === "line" || s.t === "poly" ? s.p : [s.t === "circle" ? s.c : s.at]).some(([a, b]) => !(a >= 0 && a <= 320 && b >= 0 && b <= (x.figure as { h: number }).h)))));
none("글자가 그림 칸 밖으로 잘리지 않음", bad((x) => x.figure!.kind === "draw" && x.figure!.shapes.some((t) => {
  if (t.t !== "text") return false;
  const half = ([...t.s].reduce((w, c) => w + (/[가-힣ㄱ-ㅎ]/.test(c) ? 1 : 0.62), 0) * (t.size ?? 16)) / 2;
  return t.at[0] - half < 0 || t.at[0] + half > 320;
})));
let measured = 0;
none("삼각형·사각형 각도를 다시 재면 글과 같음", bad((x) => {
  if (x.figure!.kind !== "draw" || !/°/.test(x.q.stem)) return false;
  const poly = x.figure!.shapes[0];
  if (poly.t !== "poly" || !/각형|변형|마름모/.test(x.figure!.name)) return false;
  measured++;
  const n = poly.p.length, got = poly.p.map((v, i) => deg(v, poly.p[(i + n - 1) % n], poly.p[(i + 1) % n]));
  const want = [...nums(x.q.stem.replace(/\d+(?!\d*°)/g, "")), ...nums(x.q.answer)];
  return want.some((w) => !got.some((g) => Math.abs(g - w) < 0.1));
}));
check("각도를 잰 도형 수", measured === 21, measured);
none("막대 높이를 다시 재면 글의 칸·수와 같음", bad((x) => {
  if (x.figure!.name !== "막대그래프" || x.figure!.kind !== "draw") return false;
  const grid = x.figure!.shapes.flatMap((s) => (s.t === "line" && s.p[0][1] === s.p[1][1] ? [s.p[0][1]] : []));
  const cell = grid[0] - grid[1], per = Number(/한 칸[은이] (\d+)/.exec(x.q.stem)?.[1] ?? 1);
  const got = x.figure!.shapes.flatMap((s) => (s.t === "poly" ? [Math.round(((s.p[0][1] - s.p[2][1]) / cell) * 1000) / 1000] : []));
  const cells = [...x.q.stem.matchAll(/(\d+)칸/g)].map((m) => +m[1]);
  const want = cells.length ? cells : [...x.q.stem.matchAll(/[가-힣] (\d+)명/g)].map((m) => +m[1] / per).filter((v, i, a) => !(a.length > 3 && /줄넘기/.test(x.q.stem) && i >= 3));
  return JSON.stringify(got) !== JSON.stringify(want.slice(0, got.length)) || got.length === 0;
}));
none("꺾은선 점 높이가 값에 비례", bad((x) => {
  if (x.figure!.name !== "꺾은선그래프" || x.figure!.kind !== "draw") return false;
  const y = x.figure!.shapes.flatMap((s) => (s.t === "circle" ? [s.c[1]] : []));
  const v = [...x.q.stem.split("\n\n")[1].matchAll(/ (\d+)(도|명|개)/g)].map((m) => +m[1]);
  const i = v.indexOf(Math.max(...v)), j = v.indexOf(Math.min(...v)), k = (y[j] - y[i]) / (v[i] - v[j]);
  return y.length !== v.length || k <= 0 || v.some((n, t) => Math.abs(y[j] - (n - v[j]) * k - y[t]) > 0.01);
}));
if (failed) process.exit(1);
