// 문제 그림을 그리는 도구 — question-figure.ts 와 question-figure-6.ts 가 함께 쓴다
export type Pt = [number, number];
export type Tone = "ink" | "brand" | "sun" | "soft" | "grid" | "white";
export type Shape =
  | { t: "line"; p: Pt[]; tone?: Tone; w?: number; dash?: boolean }
  | { t: "poly"; p: Pt[]; fill?: Tone; tone?: Tone }
  | { t: "circle"; c: Pt; r: number; fill?: Tone; tone?: Tone; w?: number }
  | { t: "text"; at: Pt; s: string; size?: number; tone?: "ink" | "brand" };
export type Figure = { kind: "draw"; name: string; w: number; h: number; shapes: Shape[] } | { kind: "table"; name: string; rows: string[][] };

export const W = 320;
export const rad = (d: number) => (d * Math.PI) / 180;
export const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
export const dir = (d: number): Pt => [Math.cos(rad(d)), -Math.sin(rad(d))]; // 화면은 y 가 아래로 커진다
export const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
export const text = (at: Pt, s: string, size = 16, tone: "ink" | "brand" = "ink"): Shape => ({ t: "text", at, s, size, tone });
export const mark = (at: Pt, s: string, size = 17) => text(at, s, size, s === "?" ? "brand" : "ink");
export const draw = (name: string, h: number, shapes: Shape[]): Figure => ({ kind: "draw", name, w: W, h, shapes });

/** 점들을 비율 그대로 그림 칸 가운데에 맞춘다 */
export function fit(p: Pt[], h: number, pad = 34, padX = pad): Pt[] {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - padX * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
  return p.map(([x, y]) => [W / 2 + (x - (x0 + x1) / 2) * k, h / 2 + (y - (y0 + y1) / 2) * k]);
}

/** 꼭짓점 v 에서 a, b 쪽으로 벌어진 각의 호와 글자 */
export function angle(v: Pt, a: Pt, b: Pt, label: string, near = 37): Shape[] {
  const u = unit(v, a), w = unit(v, b);
  const half = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) / 2;
  const mid = unit([0, 0], add(u, w));
  const r = near < 37 ? 14 : 20;
  const from = Math.atan2(u[1], u[0]);
  let turn = Math.atan2(w[1], w[0]) - from;
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const arc = Array.from({ length: 13 }, (_, i): Pt => [v[0] + r * Math.cos(from + (turn * i) / 12), v[1] + r * Math.sin(from + (turn * i) / 12)]);
  return [{ t: "line", p: arc, tone: "brand", w: 2 }, mark(add(v, mid, Math.min(70, Math.max(near, 15 / Math.sin(half)))), label, 15)];
}

export function polygon(name: string, raw: Pt[], opt: { angles?: (string | undefined)[]; sides?: (string | undefined)[]; h?: number; padX?: number } = {}): Figure {
  const h = opt.h ?? 210;
  const p = fit(raw, h, 34, opt.padX ?? (opt.sides ? 52 : 34)); // 옆에 길이를 적을 자리
  const n = p.length;
  const c: Pt = [p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n];
  const shapes: Shape[] = [{ t: "poly", p, fill: "soft" }];
  opt.angles?.forEach((s, i) => s && shapes.push(...angle(p[i], p[(i + n - 1) % n], p[(i + 1) % n], s)));
  opt.sides?.forEach((s, i) => {
    if (!s) return;
    const a = p[i], b = p[(i + 1) % n], m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b);
    let out: Pt = [-u[1], u[0]];
    if ((m[0] - c[0]) * out[0] + (m[1] - c[1]) * out[1] < 0) out = [-out[0], -out[1]];
    shapes.push(mark(add(m, out, 14 + Math.abs(out[0]) * (s.length > 6 ? 26 : 14)), s, 16));
  });
  return draw(name, h, shapes);
}

/** 세 각으로 그린 삼각형 — 가장 큰 각을 위에 두어 아래쪽 글자가 겹치지 않게 한다 */
export function byAngles(list: [number, string][]): Figure {
  const s = [...list].sort((x, y) => x[0] - y[0]);
  return polygon("삼각형", triangle(s[1][0], s[0][0]), { angles: [s[1][1], s[0][1], s[2][1]] });
}
export const triangle = (a: number, b: number): Pt[] => {
  const k = Math.sin(rad(b)) / Math.sin(rad(a + b));
  return [[0, 0], [1, 0], [dir(a)[0] * k, dir(a)[1] * k]];
};
export const slanted = (a: number, b: number, deg: number): Pt[] => [[0, 0], [a, 0], add([a, 0], dir(deg), b), add([0, 0], dir(deg), b)];
export const regular = (n: number): Pt[] => Array.from({ length: n }, (_, i) => dir(-90 - 180 / n + (i * 360) / n)); // 첫 변이 아래쪽 가로변
export const rect = (a: number, b: number): Pt[] => [[0, 0], [a, 0], [a, -b], [0, -b]];

/** 밑변이 아래에 놓인 도형과 점선 높이. 윗변 top 이 0 이면 삼각형, shift 는 왼쪽 위 꼭짓점의 위치 */
export function upright(name: string, base: number, top: number, height: number, shift: number, baseLabel: string, heightLabel: string, topLabel?: string): Figure {
  const raw: Pt[] = [[0, 0], [base, 0], ...(top ? [[shift + top, -height] as Pt] : []), [shift, -height]];
  const p = fit(raw, 200, 30), a = p[p.length - 1], y = p[0][1], s = 9;
  const shapes: Shape[] = [
    { t: "poly", p, fill: "soft" },
    { t: "line", p: [a, [a[0], y]], tone: "brand", dash: true },
    { t: "line", p: [[a[0], y - s], [a[0] + s, y - s], [a[0] + s, y]], tone: "brand", w: 1.5 },
    mark([a[0] + 26, (a[1] + y) / 2 + (top ? 0 : 14)], heightLabel, 15),
    mark([(p[0][0] + p[1][0]) / 2, y + 16], baseLabel, 16),
  ];
  if (topLabel) shapes.push(mark([(p[2][0] + p[3][0]) / 2, a[1] - 14], topLabel, 16));
  return draw(name, 200, shapes);
}

/** 직육면체 겨냥도. 앞면 a × c, 비스듬한 깊이 b. labels = [가로, 세로, 높이] */
export function box(a: number, b: number, c: number, labels: (string | undefined)[], name = "직육면체"): Figure {
  const k = Math.min(150 / (a + b * 0.5), 120 / (c + b * 0.4)), w = a * k, h = c * k, dx = b * 0.5 * k, dy = b * 0.4 * k;
  const x = (W - w - dx) / 2, y = 20 + dy + h, H = y + 34;
  const f = (px: number, py: number, back = 0): Pt => [x + px * w + back * dx, y - py * h - back * dy];
  const hidden = f(0, 0, 1);
  const shapes: Shape[] = [
    { t: "poly", p: [f(0, 0), f(1, 0), f(1, 1), f(0, 1)], fill: "soft" },
    { t: "poly", p: [f(0, 1), f(1, 1), f(1, 1, 1), f(0, 1, 1)], fill: "white" },
    { t: "poly", p: [f(1, 0), f(1, 0, 1), f(1, 1, 1), f(1, 1)], fill: "white" },
    ...[f(0, 0), f(1, 0, 1), f(0, 1, 1)].map((v): Shape => ({ t: "line", p: [hidden, v], w: 1.5, dash: true })),
  ];
  if (labels[0]) shapes.push(mark([x + w / 2, y + 17], labels[0], 16));
  if (labels[1]) shapes.push(mark([x + w + dx / 2 + 25, y - dy / 2 + 11], labels[1], 16));
  if (labels[2]) shapes.push(mark([x - 26, y - h / 2], labels[2], 16));
  return draw(name, H, shapes);
}
