// 수학 문제 그림 — 문제 글에 적힌 숫자를 읽어 그린다. 문항 자료는 그대로 두므로 글과 그림의 숫자가 어긋나지 않는다.
// 그림만 보고 답이 드러나는 문제(분수 크기 비교, 변의 수 세기 등)에는 그리지 않는다.
export type Pt = [number, number];
type Tone = "ink" | "brand" | "sun" | "soft" | "grid" | "white";
export type Shape =
  | { t: "line"; p: Pt[]; tone?: Tone; w?: number; dash?: boolean }
  | { t: "poly"; p: Pt[]; fill?: Tone; tone?: Tone }
  | { t: "circle"; c: Pt; r: number; fill?: Tone; tone?: Tone; w?: number }
  | { t: "text"; at: Pt; s: string; size?: number; tone?: "ink" | "brand" };
export type Figure = { kind: "draw"; name: string; w: number; h: number; shapes: Shape[] } | { kind: "table"; name: string; rows: string[][] };

const W = 320;
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const dir = (d: number): Pt => [Math.cos(rad(d)), -Math.sin(rad(d))]; // 화면은 y 가 아래로 커진다
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const text = (at: Pt, s: string, size = 16, tone: "ink" | "brand" = "ink"): Shape => ({ t: "text", at, s, size, tone });
const mark = (at: Pt, s: string, size = 17) => text(at, s, size, s === "?" ? "brand" : "ink");
const draw = (name: string, h: number, shapes: Shape[]): Figure => ({ kind: "draw", name, w: W, h, shapes });

/** 점들을 비율 그대로 그림 칸 가운데에 맞춘다 */
function fit(p: Pt[], h: number, pad = 34, padX = pad): Pt[] {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - padX * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
  return p.map(([x, y]) => [W / 2 + (x - (x0 + x1) / 2) * k, h / 2 + (y - (y0 + y1) / 2) * k]);
}

/** 꼭짓점 v 에서 a, b 쪽으로 벌어진 각의 호와 글자 */
function angle(v: Pt, a: Pt, b: Pt, label: string, near = 37): Shape[] {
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

function polygon(name: string, raw: Pt[], opt: { angles?: (string | undefined)[]; sides?: (string | undefined)[]; h?: number; padX?: number } = {}): Figure {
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
function byAngles(list: [number, string][]): Figure {
  const s = [...list].sort((x, y) => x[0] - y[0]);
  return polygon("삼각형", triangle(s[1][0], s[0][0]), { angles: [s[1][1], s[0][1], s[2][1]] });
}
const triangle = (a: number, b: number): Pt[] => {
  const k = Math.sin(rad(b)) / Math.sin(rad(a + b));
  return [[0, 0], [1, 0], [dir(a)[0] * k, dir(a)[1] * k]];
};
const slanted = (a: number, b: number, deg: number): Pt[] => [[0, 0], [a, 0], add([a, 0], dir(deg), b), add([0, 0], dir(deg), b)];
const regular = (n: number): Pt[] => Array.from({ length: n }, (_, i) => dir(-90 - 180 / n + (i * 360) / n)); // 첫 변이 아래쪽 가로변
const rect = (a: number, b: number): Pt[] => [[0, 0], [a, 0], [a, -b], [0, -b]];

/** 밑변이 아래에 놓인 도형과 점선 높이. 윗변 top 이 0 이면 삼각형, shift 는 왼쪽 위 꼭짓점의 위치 */
function upright(name: string, base: number, top: number, height: number, shift: number, baseLabel: string, heightLabel: string, topLabel?: string): Figure {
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

/** 합동인 두 삼각형. 세 변의 길이로 그리고, 오른쪽 것은 뒤집어 놓는다. 꼭짓점은 ㄱㄴㄷ ↔ ㄹㅁㅂ */
function congruent(ab: number, bc: number, ca: number, label: { sides?: (string | undefined)[]; angles?: (string | undefined)[]; ask?: number; askAngle?: number }): Figure {
  const x = (ab * ab + bc * bc - ca * ca) / (2 * bc), y = Math.sqrt(ab * ab - x * x); // ㄴ=(0,0), ㄷ=(bc,0), ㄱ=(x,-y)
  const lo = Math.min(0, x), wide = Math.max(bc, x) - lo, k = Math.min((label.angles ? 112 : 98) / wide, 118 / y), base = 40 + y * k + (118 - y * k) / 2;
  const left: Pt[] = [[x, -y], [0, 0], [bc, 0]].map(([a, b]): Pt => [80 + (a - lo - wide / 2) * k, base + b * k]);
  const right = left.map(([a, b]): Pt => [W - a, b]);
  const shapes: Shape[] = [];
  [left, right].forEach((p, t) => {
    const c: Pt = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    shapes.push({ t: "poly", p, fill: "soft" });
    p.forEach((v, i) => {
      shapes.push(text(add(v, unit(c, v), 13), (t ? "ㄹㅁㅂ" : "ㄱㄴㄷ")[i], 15));
      const a = p[i], b = p[(i + 1) % 3], m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b);
      let out: Pt = [-u[1], u[0]];
      if ((m[0] - c[0]) * out[0] + (m[1] - c[1]) * out[1] < 0) out = [-out[0], -out[1]];
      const s = t ? (label.ask === i ? "?" : undefined) : label.sides?.[i];
      if (s) shapes.push(mark(add(m, out, 11 + Math.abs(out[0]) * 12), s, 14));
      const g = t ? (label.askAngle === i ? "?" : undefined) : label.angles?.[i];
      if (g) shapes.push(...angle(v, p[(i + 2) % 3], p[(i + 1) % 3], g, 28));
    });
  });
  return draw("합동인 두 도형", 196, shapes);
}

/** 가운데 세로 직선(대칭축)을 지나는 도형. p 는 화면 좌표, names 는 꼭짓점 이름 */
function axial(name: string, h: number, p: Pt[], names: string, axis: [number, number], more: Shape[]): Figure {
  const c: Pt = [p.reduce((s, v) => s + v[0], 0) / p.length, p.reduce((s, v) => s + v[1], 0) / p.length];
  return draw(name, h, [
    { t: "poly", p, fill: "soft" }, { t: "line", p: [[W / 2, axis[0]], [W / 2, axis[1]]], tone: "brand", dash: true },
    ...p.map((v, i) => text(add(v, Math.abs(v[0] - W / 2) < 1 ? [14, v[1] < c[1] ? -8 : 10] : unit(c, v), Math.abs(v[0] - W / 2) < 1 ? 1 : 14), names[i], 15)), ...more,
  ]);
}

/** 직육면체 겨냥도. 앞면 a × c, 비스듬한 깊이 b. labels = [가로, 세로, 높이] */
function box(a: number, b: number, c: number, labels: (string | undefined)[], name = "직육면체"): Figure {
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

/** 정육면체 전개도: 한 줄로 이은 네 면과 up 번째 면의 위쪽, down 번째 면의 아래쪽 면 */
function net(up: number, down: number, names: string[] | null, side?: string): Figure {
  const s = 54, x = (W - 4 * s) / 2, y = 10 + s;
  const at: Pt[] = [...[0, 1, 2, 3].map((i): Pt => [x + i * s, y]), [x + up * s, y - s], [x + down * s, y + s]];
  return draw("정육면체의 전개도", 3 * s + 20, [
    ...at.map(([a, b]): Shape => ({ t: "poly", p: [[a, b], [a + s, b], [a + s, b + s], [a, b + s]], fill: "soft" })),
    ...(names ? at.map(([a, b], i) => text([a + s / 2, b + s / 2], names[i], 17)) : []),
    ...(side ? [mark([x - 24, y + s / 2], side, 15)] : []),
  ]);
}

/** 똑같이 n 칸으로 나눈 회전판. 앞의 yellow 칸은 노란색, 나머지는 파란색 */
function spinner(n: number, yellow: number): Figure {
  const c: Pt = [W / 2, 90], step = 360 / n;
  return draw("회전판", 180, [
    ...Array.from({ length: n }, (_, i): Shape => ({ t: "poly", p: [c, ...Array.from({ length: 13 }, (_, j) => add(c, dir(90 - (i + j / 12) * step), 80))], fill: i < yellow ? "sun" : "brand" })),
    { t: "circle", c, r: 5, fill: "ink" }, { t: "line", p: [c, add(c, dir(90), 50)], w: 5 },
  ]);
}

function balls(yellow: number, blue: number): Figure {
  const n = yellow + blue, row = Math.min(5, n), gap = 34, rows = Math.ceil(n / row), h = 74 + rows * gap;
  return draw("공이 든 주머니", h, [
    { t: "poly", p: [[122, 12], [198, 12], [190, 34], [254, 58], [254, h - 10], [66, h - 10], [66, 58], [130, 34]], fill: "white" }, { t: "line", p: [[130, 34], [190, 34]], w: 3, tone: "brand" },
    ...Array.from({ length: n }, (_, i): Shape => ({ t: "circle", c: [W / 2 + ((i % row) - ((Math.floor(i / row) < rows - 1 ? row : n - row * (rows - 1)) - 1) / 2) * gap, 68 + Math.floor(i / row) * gap], r: 13, fill: i < yellow ? "sun" : "brand" })),
  ]);
}

function clock(hour: number, min: number): Figure {
  const c: Pt = [W / 2, 100];
  const at = (d: number, r: number) => add(c, dir(90 - d), r);
  return draw("시계", 200, [
    { t: "circle", c, r: 90, fill: "white", w: 4 },
    ...Array.from({ length: 60 }, (_, i): Shape => ({ t: "line", p: [at(i * 6, 86), at(i * 6, i % 5 ? 82 : 77)], w: i % 5 ? 1 : 2.5 })),
    ...Array.from({ length: 12 }, (_, i) => text(at((i + 1) * 30, 65), String(i + 1), 15)),
    { t: "line", p: [c, at((hour % 12) * 30 + min / 2, 38)], w: 6 },
    { t: "line", p: [c, at(min * 6, 54)], w: 3.5, tone: "brand" },
    { t: "circle", c, r: 5, fill: "ink" },
  ]);
}

type Bar = { name: string; cells: number | null };
function bars(list: Bar[], per: number, unitName: string): Figure {
  const rows = Math.max(5, ...list.map((b) => b.cells ?? 0)) + 1;
  const cell = rows > 12 ? 12 : 16;
  const x0 = 42, x1 = W - 8, y0 = 26 + rows * cell, slot = (x1 - x0) / list.length, bw = Math.min(40, slot * 0.55);
  const shapes: Shape[] = [text([x0 - 16, 12], `(${unitName})`, 13)];
  for (let i = 0; i <= rows; i++) {
    shapes.push({ t: "line", p: [[x0, y0 - i * cell], [x1, y0 - i * cell]], tone: i % 5 ? "grid" : "ink", w: i % 5 ? 1 : i ? 0.8 : 2 });
    if (i % 5 === 0) shapes.push(text([x0 - 16, y0 - i * cell], String(i * per), 13));
  }
  shapes.push({ t: "line", p: [[x0, y0], [x0, y0 - rows * cell]], w: 2 });
  list.forEach((b, i) => {
    const x = x0 + slot * (i + 0.5), top = y0 - (b.cells ?? 0) * cell;
    // 모르는 막대는 높이를 짐작하게 하지 않도록 물음표만 둔다
    shapes.push(b.cells === null ? mark([x, y0 - 14], "?", 22) : { t: "poly", p: [[x - bw / 2, y0], [x + bw / 2, y0], [x + bw / 2, top], [x - bw / 2, top]], fill: "sun" });
    shapes.push(text([x, y0 + 14], b.name, 14));
  });
  return draw("막대그래프", y0 + 28, shapes);
}

function lines(list: { name: string; v: number }[], unitName: string): Figure {
  const vs = list.map((d) => d.v), max = Math.max(...vs), min = Math.min(...vs);
  const step = max - min > 35 ? 5 : 1, big = step * 5;
  const cut = min > 20; // 큰 수는 아래쪽을 줄여(물결선) 그린다
  const lo = cut ? Math.floor(min / big) * big - (min % big ? 0 : big) : 0, hi = (Math.floor(max / big) + 1) * big;
  const x0 = 44, x1 = W - 6, base = cut ? 206 : 186, y = (v: number) => 186 - ((v - lo) / (hi - lo)) * 158, slot = (x1 - x0) / list.length;
  const shapes: Shape[] = [text([x0 - 18, 12], `(${unitName})`, 13)];
  for (let v = lo; v <= hi; v += step) {
    const major = v % big === 0;
    shapes.push({ t: "line", p: [[x0, y(v)], [x1, y(v)]], tone: major ? "ink" : "grid", w: major ? 0.7 : 0.8 });
    if (major) shapes.push(text([x0 - 18, y(v)], String(v), 13));
  }
  if (cut) {
    shapes.push(text([x0 - 18, base], "0", 13));
    for (const dy of [-12, -8]) shapes.push({ t: "line", p: Array.from({ length: 41 }, (_, i): Pt => [x0 - 6 + ((x1 - x0 + 6) * i) / 40, base + dy + 2 * Math.sin((i * Math.PI) / 2)]), w: 1.2, tone: "brand" });
  }
  shapes.push({ t: "line", p: [[x0, 24], [x0, base], [x1, base]], w: 2 });
  const p = list.map((d, i): Pt => [x0 + slot * (i + 0.5), y(d.v)]);
  shapes.push({ t: "line", p, tone: "brand", w: 2.5 }, ...p.map((c): Shape => ({ t: "circle", c, r: 4, fill: "brand", tone: "brand" })), ...list.map((d, i) => text([p[i][0], base + 14], d.name, 12)));
  return draw("꺾은선그래프", base + 28, shapes);
}

function people(big: number, small: number): Figure {
  const one = (x: number, y: number, k: number): Shape[] => [
    { t: "circle", c: [x, y - 11 * k], r: 6 * k, fill: "sun", w: 1.5 },
    { t: "poly", p: [[x - 8 * k, y + 13 * k], [x - 8 * k, y + 2 * k], [x - 4 * k, y - 3 * k], [x + 4 * k, y - 3 * k], [x + 8 * k, y + 2 * k], [x + 8 * k, y + 13 * k]], fill: "sun" },
  ];
  const row = (n: number, gap: number, y: number, k: number) => Array.from({ length: n }, (_, i) => one(W / 2 + (i - (n - 1) / 2) * gap, y, k)).flat();
  return draw("그림그래프", 178, [...row(big, 44, 38, 1.7), ...row(small, 26, 90, 0.9), { t: "line", p: [[20, 116], [W - 20, 116]], tone: "grid", w: 1 }, ...one(84, 150, 1.7), text([124, 148], "10명", 15), ...one(202, 150, 0.9), text([232, 148], "1명", 15)]);
}

const SIDES: Record<string, number> = { 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10 };
const ARROW: Record<string, number> = { 위쪽: 90, 오른쪽: 0, 아래쪽: 270, 왼쪽: 180 };

/** "2와 1/2" · "3/4" · "4" → 수 */
const mixed = (s: string) => {
  const m = /^(?:(\d+)[과와] )?(\d+)\/(\d+)$/.exec(s);
  return m ? +(m[1] ?? 0) + +m[2] / +m[3] : +s;
};
type Rule = [RegExp, (m: RegExpExecArray) => Figure | null];
const RULES: Rule[] = [
  // 도형의 이름
  [/^두 점을 곧게 이은 선을/, () => draw("두 점을 이은 선", 90, [{ t: "line", p: [[80, 40], [240, 40]], w: 3 }, ...[80, 240].map((x): Shape => ({ t: "circle", c: [x, 40], r: 5, fill: "ink" })), text([80, 66], "ㄱ"), text([240, 66], "ㄴ")])],
  [/^한 점에서 시작하여 한쪽으로 끝없이/, () => draw("한쪽으로 늘인 선", 90, [{ t: "line", p: [[60, 40], [W, 40]], w: 3 }, ...[60, 190].map((x): Shape => ({ t: "circle", c: [x, 40], r: 5, fill: "ink" })), text([60, 66], "ㄱ"), text([190, 66], "ㄴ")])],
  [/^원의 한가운데에 있는 점을/, () => draw("원", 170, [{ t: "circle", c: [160, 85], r: 72, fill: "soft" }, { t: "circle", c: [160, 85], r: 5, fill: "brand", tone: "brand" }, mark([160, 108], "?")])],
  // 네모
  [/^정사각형의 한 변의 길이가 (\d+)cm/, (m) => polygon("정사각형", rect(1, 1), { sides: [`${m[1]}cm`, "?"], h: 180 })],
  [/^한 변의 길이가 (\d+)cm인 정사각형/, (m) => polygon("정사각형", rect(1, 1), { sides: [`${m[1]}cm`], h: 180 })],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm인 직사각형/, (m) => polygon("직사각형", rect(+m[1], +m[2]), { sides: [`${m[1]}cm`, `${m[2]}cm`], h: 180 })],
  [/^크기가 같은 정사각형 (\d)개를 겹치지 않게 한 줄로/, (m) => {
    const n = +m[1], s = 72, x = (W - n * s) / 2;
    return draw("이어 붙인 정사각형", 100, Array.from({ length: n }, (_, i): Shape => ({ t: "poly", p: rect(s, s).map(([a, b]): Pt => [x + i * s + a, 86 + b]), fill: "soft" })));
  }],
  [/^한 변의 길이가 (\d+)cm인 마름모/, (m) => polygon("마름모", slanted(1, 1, 65), { sides: [`${m[1]}cm`], h: 180 })],
  [/^평행사변형의 한 변은 (\d+)cm이고, 이웃한 다른 한 변은 (\d+)cm/, (m) => polygon("평행사변형", slanted(+m[1], +m[2], 65), { sides: [`${m[1]}cm`, `${m[2]}cm`], h: 190 })],
  [/^평행사변형에서 한 각의 크기가 (\d+)°/, (m) => polygon("평행사변형", slanted(1.7, 1, +m[1]), { angles: [`${m[1]}°`, "?"], h: 180 })],
  [/^마름모의 한 각이 (\d+)°/, (m) => polygon("마름모", slanted(1, 1, +m[1]), { angles: [`${m[1]}°`, "?", "?"] })],
  [/^사각형의 세 각이 (\d+)°, (\d+)°, (\d+)°/, (m) => {
    const [a, b, c] = [+m[1], +m[2], +m[3]];
    const A: Pt = [0, 0], B: Pt = [1.5, 0], D = dir(a), u = dir(180 - b), v = dir(360 - b - c); // B→C, C→D 방향
    const k = ((D[0] - B[0]) * v[1] - (D[1] - B[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
    return polygon("사각형", [A, B, add(B, u, k), D], { angles: [`${a}°`, `${b}°`, `${c}°`, "?"] });
  }],
  [/^둘레가 \d+cm이고 가로가 (\d+)cm인 직사각형/, (m) => polygon("직사각형", rect(1.5, 1), { sides: [`${m[1]}cm`, "?"], h: 180 })],
  // 밑변과 높이 (5학년)
  [/^밑변의 길이가 (\d+)cm, 높이가 (\d+)cm인 평행사변형/, (m) => upright("평행사변형", +m[1], +m[1], +m[2], 0.35 * +m[2], `${m[1]}cm`, `${m[2]}cm`)],
  [/^밑변의 길이가 (\d+)cm, 높이가 (\d+)cm인 삼각형/, (m) => upright("삼각형", +m[1], 0, +m[2], 0.36 * +m[1], `${m[1]}cm`, `${m[2]}cm`)],
  [/^넓이가 \d+cm²이고 밑변의 길이가 (\d+)cm인 삼각형/, (m) => upright("삼각형", 1.5, 0, 1, 0.54, `${m[1]}cm`, "?")],
  [/^윗변의 길이가 (\d+)cm, 아랫변의 길이가 (\d+)cm, 높이가 (\d+)cm인 사다리꼴/, (m) => upright("사다리꼴", +m[2], +m[1], +m[3], 0.4 * (+m[2] - +m[1]), `${m[2]}cm`, `${m[3]}cm`, `${m[1]}cm`)],
  [/^두 대각선의 길이가 각각 (\d+)cm, (\d+)cm인 마름모/, (m) => {
    const k = Math.min(190 / +m[1], 140 / +m[2]), a = (+m[1] * k) / 2, b = (+m[2] * k) / 2, c: Pt = [140, 14 + b], y = c[1] + b + 16, x = c[0] + a + 18;
    return draw("마름모", y + 28, [
      { t: "poly", p: [[c[0] - a, c[1]], [c[0], c[1] + b], [c[0] + a, c[1]], [c[0], c[1] - b]], fill: "soft" },
      { t: "line", p: [[c[0] - a, c[1]], [c[0] + a, c[1]]], tone: "brand", dash: true }, { t: "line", p: [[c[0], c[1] - b], [c[0], c[1] + b]], tone: "brand", dash: true },
      { t: "line", p: [[c[0] - a, y], [c[0] + a, y]], w: 1.5 }, ...[-a, a].map((d): Shape => ({ t: "line", p: [[c[0] + d, y - 6], [c[0] + d, y + 6]], w: 1.5 })), mark([c[0], y + 16], `${m[1]}cm`, 16),
      { t: "line", p: [[x, c[1] - b], [x, c[1] + b]], w: 1.5 }, ...[-b, b].map((d): Shape => ({ t: "line", p: [[x - 6, c[1] + d], [x + 6, c[1] + d]], w: 1.5 })), mark([x + 28, c[1]], `${m[2]}cm`, 16),
    ]);
  }],
  // 수의 범위 (5학년)
  [/^수직선에서 (\d+)에 속이 (찬|빈) 점을, (\d+)에 속이 (찬|빈) 점을/, (m) => draw("수직선", 84, [
    { t: "line", p: [[20, 36], [300, 36]], w: 1.5 }, { t: "line", p: [[290, 30], [300, 36], [290, 42]], w: 1.5 }, { t: "line", p: [[80, 36], [240, 36]], tone: "brand", w: 5 },
    ...[[80, m[2]], [240, m[4]]].map(([x, f]): Shape => ({ t: "circle", c: [x as number, 36], r: 7, fill: f === "찬" ? "brand" : "white", tone: "brand", w: 3 })), text([80, 62], m[1], 16), text([240, 62], m[3], 16),
  ])],
  [/^가로가 ((?:\d+[과와] )?\d+\/\d+)m, 세로가 ((?:\d+[과와] )?\d+\/\d+)m인 직사각형의 넓이/, (m) => polygon("직사각형", rect(mixed(m[1]), mixed(m[2])), { sides: [`${m[1]}m`, `${m[2]}m`], h: 180, padX: 86 })],
  [/^가로가 (\d+\.\d)cm, 세로가 (\d+\.\d)cm인 직사각형/, (m) => polygon("직사각형", rect(+m[1], +m[2]), { sides: [`${m[1]}cm`, `${m[2]}cm`], h: 180, padX: 62 })],
  // 합동과 대칭
  [/^삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이고.*?입니다\. (.+)$/, (m) => {
    const len = (s: string) => new RegExp(`변 ${s}이 (\\d+)cm`).exec(m[1])?.[1], ab = len("ㄱㄴ"), bc = len("ㄴㄷ"), all = /둘레가 (\d+)cm/.exec(m[1])?.[1], ca = len("ㄷㄱ");
    const ask = ["ㄹㅁ", "ㅁㅂ", "ㅂㄹ"].findIndex((s) => m[1].includes(`변 ${s}은 몇`));
    if (ab && bc) return congruent(+ab, +bc, ca ? +ca : +all! - +ab - +bc, { sides: [`${ab}cm`, `${bc}cm`, ca && `${ca}cm`], ask });
    const deg = /각 ㄴㄱㄷ이 (\d+)°, 각 ㄱㄴㄷ이 (\d+)°/.exec(m[1]);
    if (!deg) return congruent(4, 5, 3.6, {});
    const s = (d: number) => Math.sin(rad(d)), [a, b] = [+deg[1], +deg[2]];
    return congruent(s(a + b), s(a), s(b), { angles: [`${a}°`, `${b}°`], askAngle: 2 });
  }],
  [/^(정[삼사오육팔]각형)의 대칭축은/, (m) => polygon(m[1], regular(SIDES[m[1][1]] ?? 3), { h: 180 })],
  [/^직선 가를 대칭축으로 하는 선대칭도형이 .+거리는 (\d+)cm입니다/, (m) => axial("선대칭도형", 214, [[160, 30], [66, 150], [254, 150]], " ㄴㄷ", [8, 172], [
    text([176, 14], "가", 15), { t: "line", p: [[160, 140], [150, 140], [150, 150]], tone: "brand", w: 1.5 }, mark([113, 167], `${m[1]}cm`, 15),
    { t: "line", p: [[66, 186], [254, 186]], w: 1.5 }, ...[66, 254].map((x): Shape => ({ t: "line", p: [[x, 180], [x, 192]], w: 1.5 })), mark([160, 202], "?"),
  ])],
  [/^직선 ㄱㄹ을 대칭축으로 하는 선대칭도형인 삼각형 ㄱㄴㄷ이 있습니다\. 각 ㄱㄴㄷ이 (\d+)°/, (m) => {
    const [b, c, a] = fit(triangle(+m[1], +m[1]), 210, 34);
    return axial("선대칭도형", 214, [a, b, c], "ㄱㄴㄷ", [12, b[1] + 18], [text([174, b[1] + 13], "ㄹ", 15), ...angle(b, a, c, `${m[1]}°`)]);
  }],
  [/^직선 ㄱㄷ을 대칭축으로 하는 선대칭도형인 사각형 .+변 ㄱㄴ이 (\d+)cm, 변 ㄴㄷ이 (\d+)cm/, (m) => {
    const [s, l] = [+m[1], +m[2]], w = s * 0.86, t = Math.sqrt(s * s - w * w), d = Math.sqrt(l * l - w * w), k = 150 / (t + d);
    const p: Pt[] = [[160, 28], [160 - w * k, 28 + t * k], [160, 178], [160 + w * k, 28 + t * k]];
    return axial("선대칭도형", 206, p, "ㄱㄴㄷㄹ", [6, 200], [mark([(p[0][0] + p[1][0]) / 2 - 20, (p[0][1] + p[1][1]) / 2 - 12], `${s}cm`, 15), mark([(p[1][0] + p[2][0]) / 2 - 26, (p[1][1] + p[2][1]) / 2 + 10], `${l}cm`, 15)]);
  }],
  [/^점 ㅇ을 대칭의 중심으로 하는 점대칭도형(이|인 사각형)/, (m) => {
    const src = m.input, quad = m[1] !== "이", side = /변 ㄱㄴ이 (\d+)cm, 변 ㄴㄷ이 (\d+)cm/.exec(src), whole = /선분 ㄱㄷ은 (\d+)cm/.exec(src)?.[1], half = /선분 ㄱㅇ은 (\d+)cm/.exec(src)?.[1];
    const [B, C, D, A] = fit(quad && side ? slanted(+side[2], +side[1], 65) : slanted(1.7, 1, 65), 190, 34, 60), O: Pt = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    const shapes: Shape[] = [{ t: "poly", p: [A, B, C, D], fill: "soft" }];
    if (!quad) shapes.push({ t: "line", p: [A, C], tone: "brand", w: 2.5 });
    shapes.push({ t: "circle", c: O, r: 4, fill: "ink" }, text(add(O, [8, -14]), "ㅇ", 15), ...[A, B, C, D].map((v, i) => text(add(v, unit(O, v), 14), "ㄱㄴㄷㄹ"[i], 15)));
    if (side) shapes.push(mark([(A[0] + B[0]) / 2 - 26, (A[1] + B[1]) / 2], `${side[1]}cm`, 15), mark([(B[0] + C[0]) / 2, B[1] + 16], `${side[2]}cm`, 15));
    if (half) shapes.push(mark([(A[0] + O[0]) / 2 - 8, (A[1] + O[1]) / 2 + 20], `${half}cm`, 15));
    if (whole) shapes.push(mark([(A[0] + O[0]) / 2 - 8, (A[1] + O[1]) / 2 + 20], "?", 16));
    return draw("점대칭도형", 190, shapes);
  }],
  // 직육면체
  [/^가로가 (\d+)cm, 세로가 (\d+)cm, 높이가 (\d+)cm인 직육면체/, (m) => box(+m[1], +m[2], +m[3], [1, 2, 3].map((i) => `${m[i]}cm`))],
  [/^모든 모서리의 길이의 합이 (\d+)cm인 직육면체가 있습니다\. 가로가 (\d+)cm, 세로가 (\d+)cm/, (m) => box(+m[2], +m[3], (+m[2] + +m[3]) / 2, [`${m[2]}cm`, `${m[3]}cm`, "?"])], // 높이는 짐작할 수 없게 정해진 모양으로
  [/^한 모서리의 길이가 (\d+)cm인 정육면체가/, (m) => box(1, 1, 1, [`${m[1]}cm`], "정육면체")],
  [/^모든 모서리의 길이의 합이 \d+cm인 정육면체가/, () => box(1, 1, 1, ["?"], "정육면체")],
  [/^정육면체의 전개도에 면 가, 나, 다, 라를 .+면 (.)의 위쪽에 면 마를, 면 (.)의 아래쪽에 면 바를/, (m) => net("가나다라".indexOf(m[1]), "가나다라".indexOf(m[2]), [..."가나다라마바"])],
  [/^한 모서리의 길이가 (\d+)cm인 정육면체의 전개도를/, (m) => net(1, 1, null, `${m[1]}cm`)],
  // 평균과 가능성
  [/기록을 나타낸 표입니다\.\n\n(.+)\n\n/, (m) => {
    const cells = m[1].split(", ").map((s) => /^(\S+) (\d+|□)(개|번)$/.exec(s));
    return cells.every(Boolean) ? { kind: "table", name: "기록 표", rows: [["이름", ...cells.map((c) => c![1])], [`기록(${cells[0]![3]})`, ...cells.map((c) => c![2])]] } : null;
  }],
  [/^주머니에 노란 공 (\d+)개와 파란 공 (\d+)개가/, (m) => balls(+m[1], +m[2])],
  [/^주머니에 (노란|파란) 공만 (\d+)개/, (m) => (m[1] === "노란" ? balls(+m[2], 0) : balls(0, +m[2]))],
  [/^회전판을 똑같이 (\d+)칸으로 나누어 (\d+)칸은 노란색/, (m) => spinner(+m[1], +m[2])],
  // 삼각형과 각
  [/^삼각형의 두 각이 (\d+)°, (\d+)°/, (m) => byAngles([[+m[1], `${m[1]}°`], [+m[2], `${m[2]}°`], [180 - +m[1] - +m[2], "?"]])],
  [/^세 각이 (?:각각 )?(\d+)°, (\d+)°, (\d+)°인 삼각형/, (m) => byAngles([1, 2, 3].map((i) => [+m[i], `${m[i]}°`]))],
  [/^한 변의 길이가 (\d+)cm인 정삼각형/, (m) => polygon("정삼각형", triangle(60, 60), { sides: [`${m[1]}cm`], h: 190 })],
  [/^이등변삼각형에서 크기가 같은 두 각이 각각 (\d+)°/, (m) => polygon("이등변삼각형", triangle(+m[1], +m[1]), { angles: [`${m[1]}°`, `${m[1]}°`, "?"] })],
  [/^이등변삼각형에서 길이가 같은 두 변 사이의 각이 (\d+)°/, (m) => polygon("이등변삼각형", triangle(90 - +m[1] / 2, 90 - +m[1] / 2), { angles: ["?", undefined, `${m[1]}°`] })],
  [/^두 변의 길이가 각각 (\d+)cm이고 나머지 한 변이 (\d+)cm인 이등변삼각형/, (m) => {
    const [s, b] = [+m[1], +m[2]];
    return polygon("이등변삼각형", [[0, 0], [b, 0], [b / 2, -Math.sqrt(s * s - (b * b) / 4)]], { sides: [`${b}cm`, `${s}cm`, `${s}cm`] });
  }],
  [/^(\d+)°인 각은 예각, 직각, 둔각/, (m) => {
    const d = +m[1], [v, a, b] = fit([[0, 0], [1, 0], dir(d)], 170, 26);
    return draw("각", 170, [{ t: "line", p: [a, v, b], w: 3 }, ...angle(v, a, b, `${d}°`)]);
  }],
  [/^직각을 두 각으로 나누었더니 한 각이 (\d+)°/, (m) => {
    const v: Pt = [85, 180], far = (d: number) => add(v, dir(d), 155), a = +m[1];
    return draw("둘로 나눈 직각", 200, [{ t: "line", p: [far(0), v, far(90)], w: 3 }, { t: "line", p: [v, far(a)], w: 2 }, ...angle(v, far(0), far(a), `${a}°`), ...angle(v, far(a), far(90), "?")]);
  }],
  [/^시계가 (\d+)시를 가리킬 때/, (m) => clock(+m[1], 0)],
  [/^오[전후] (\d+)시 (\d+)분에 출발하여/, (m) => clock(+m[1], +m[2])],
  // 원
  [/^반지름이 (\d+)cm인 원의 지름은/, (m) => draw("원", 180, [{ t: "circle", c: [160, 90], r: 78, fill: "soft" }, { t: "line", p: [[160, 90], [238, 90]], tone: "brand", w: 2.5 }, { t: "circle", c: [160, 90], r: 4, fill: "ink" }, mark([200, 74], `${m[1]}cm`)])],
  [/^지름이 (\d+)cm인 원의 반지름은/, (m) => draw("원", 180, [{ t: "circle", c: [160, 90], r: 78, fill: "soft" }, { t: "line", p: [[82, 90], [238, 90]], tone: "brand", w: 2.5 }, { t: "circle", c: [160, 90], r: 4, fill: "ink" }, mark([160, 70], `${m[1]}cm`)])],
  [/^반지름이 (\d+)cm인 원 (\d)개를 서로 맞닿게/, (m) => {
    const n = +m[2], r = Math.min(46, (W - 12) / 2 / n), y = r + 6, x0 = W / 2 - n * r;
    return draw("맞닿은 원", y + r + 44, [
      ...Array.from({ length: n }, (_, i): Shape => ({ t: "circle", c: [x0 + r * (2 * i + 1), y], r, fill: "soft" })),
      { t: "line", p: [[x0 + r, y], [x0 + 2 * r, y]], tone: "brand", w: 2.5 }, { t: "circle", c: [x0 + r, y], r: 3, fill: "ink" }, mark([x0 + r, y - 14], `${m[1]}cm`, 14),
      { t: "line", p: [[x0, y + r + 14], [W - x0, y + r + 14]], w: 1.5 }, ...[x0, W - x0].map((x): Shape => ({ t: "line", p: [[x, y + r + 8], [x, y + r + 20]], w: 1.5 })), mark([W / 2, y + r + 32], "?"),
    ]);
  }],
  [/^정사각형 안에 크기가 같은 원 2개를 가로로.*반지름이 (\d+)cm/, (m) => draw("정사각형과 원", 200, [
    { t: "poly", p: [[70, 10], [250, 10], [250, 190], [70, 190]], fill: "white" }, ...[115, 205].map((x): Shape => ({ t: "circle", c: [x, 100], r: 45, fill: "soft" })),
    { t: "line", p: [[115, 100], [160, 100]], tone: "brand", w: 2.5 }, { t: "circle", c: [115, 100], r: 3, fill: "ink" }, mark([134, 85], `${m[1]}cm`, 15),
  ])],
  [/^큰 원의 지름이 (\d+)cm입니다/, (m) => draw("큰 원과 작은 원", 226, [
    { t: "circle", c: [160, 98], r: 90, fill: "white" }, ...[115, 205].map((x): Shape => ({ t: "circle", c: [x, 98], r: 45, fill: "soft" })),
    ...[115, 205].map((x): Shape => ({ t: "circle", c: [x, 98], r: 3, fill: "ink" })), { t: "line", p: [[70, 200], [250, 200]], w: 1.5 }, ...[70, 250].map((x): Shape => ({ t: "line", p: [[x, 194], [x, 206]], w: 1.5 })), mark([160, 216], `${m[1]}cm`),
  ])],
  // 분수
  [/^전체를 똑같이 (\d+)[으]?로 나눈 것 중의 (\d+)/, (m) => strip(+m[1], +m[2])],
  [/^색 테이프 한 개를 똑같이 (\d+)칸으로 나누어 (\d+)칸에 색칠/, (m) => strip(+m[1], +m[2])],
  [/^피자 한 판을 똑같이 (\d+)조각으로/, (m) => {
    const c: Pt = [W / 2, 90], n = +m[1];
    return draw("똑같이 나눈 피자", 180, [{ t: "circle", c, r: 80, fill: "sun", w: 4 }, ...Array.from({ length: n }, (_, i): Shape => ({ t: "line", p: [c, add(c, dir((i * 360) / n), 80)], w: 2 }))]);
  }],
  [/^(\d+)\/(\d+)[과와] 크기가 같은 분수는/, (m) => strip(+m[2], +m[1])],
  // 표와 그래프
  [/대응 관계를 나타낸 표입니다\.\n\n□ (.+)\n△ (.+)\n\n/, (m) => ({ kind: "table", name: "대응 관계 표", rows: [["□", ...m[1].split(", ")], ["△", ...m[2].split(", ")]] })],
  [/조사한 표입니다\.\n\n(.+)\n\n/, (m) => {
    const cells = m[1].split(", ").map((s) => /^(\S+) (\d+|□)명$/.exec(s));
    return cells.every(Boolean) ? { kind: "table", name: "조사한 표", rows: [["항목", ...cells.map((c) => c![1])], ["수(명)", ...cells.map((c) => c![2])]] } : null;
  }],
  [/^그림그래프에서 큰 그림은 10명, 작은 그림은 1명을 나타냅니다\. 큰 그림 (\d)개와 작은 그림 (\d)개는/, (m) => people(+m[1], +m[2])],
  [/^막대그래프의 세로 눈금 한 칸이 (\d+)명을 나타냅니다\. 막대의 길이가 (\d+)칸/, (m) => bars([{ name: "", cells: +m[2] }], +m[1], "명")],
  [/막대그래프로 나타냈습니다.*\n\n(.+)\n\n/, (m) => {
    const list = [...m[1].matchAll(/(\S+) (\d+)명/g)].map((x) => ({ name: x[1], cells: +x[2] }));
    return list.length > 2 ? bars(list, 1, "명") : null;
  }],
  [/막대그래프로 나타냈습니다\. 세로 눈금 한 칸은 (\d+)명이고, (1반.+칸)입니다/, (m) => bars([...m[2].matchAll(/(\d반) 막대는 (\d+)칸/g)].map((x) => ({ name: x[1], cells: +x[2] })), +m[1], "명")],
  [/^막대그래프에서 세로 눈금 한 칸은 (\d+)권입니다\. 동화책 막대는 (\d+)칸, 과학책 막대는 (\d+)칸/, (m) => bars([{ name: "동화책", cells: +m[2] }, { name: "과학책", cells: +m[3] }], +m[1], "권")],
  [/좋아하는 운동을 조사했습니다\. (.+)이고 나머지는 모두 줄넘기입니다\. 세로 눈금 한 칸이 (\d+)명/, (m) => bars([...[...m[1].matchAll(/(\S+) (\d+)명/g)].map((x) => ({ name: x[1], cells: +x[2] / +m[2] })), { name: "줄넘기", cells: null }], +m[2], "명")],
  [/꺾은선그래프.*\n\n(.+)\n\n/, (m) => {
    const list = m[1].split(", ").map((s) => /^(.+) (\d+)(도|명|개)$/.exec(s));
    return list.every(Boolean) ? lines(list.map((x, i) => ({ name: i ? x![1].replace("오전 ", "") : x![1], v: +x![2] })), list[0]![3]) : null;
  }],
  // 도형 움직이기
  [/^모눈종이에서 왼쪽에서 (\d)번째 칸, 아래에서 (\d)번째 칸에 있는 점/, (m) => {
    const s = 26, x0 = 60, y0 = 166, nx = 8, ny = 6;
    return draw("모눈종이", 192, [
      ...Array.from({ length: nx + 1 }, (_, i): Shape => ({ t: "line", p: [[x0 + i * s, y0], [x0 + i * s, y0 - ny * s]], tone: "grid", w: 1.2 })),
      ...Array.from({ length: ny + 1 }, (_, i): Shape => ({ t: "line", p: [[x0, y0 - i * s], [x0 + nx * s, y0 - i * s]], tone: "grid", w: 1.2 })),
      ...Array.from({ length: nx }, (_, i) => text([x0 + (i + 0.5) * s, y0 + 13], String(i + 1), 13)), ...Array.from({ length: ny }, (_, i) => text([x0 - 13, y0 - (i + 0.5) * s], String(i + 1), 13)),
      { t: "circle", c: [x0 + (+m[1] - 0.5) * s, y0 - (+m[2] - 0.5) * s], r: 7, fill: "brand", tone: "brand" },
    ]);
  }],
  [/^(위쪽|오른쪽|아래쪽|왼쪽)을 가리키는 화살표를/, (m) => {
    const c: Pt = [W / 2, 62], u = dir(ARROW[m[1]]), v: Pt = [-u[1], u[0]], at = (a: number, b: number) => add(add(c, u, a), v, b);
    return draw("처음 화살표", 142, [{ t: "poly", p: [at(50, 0), at(12, 32), at(12, 13), at(-46, 13), at(-46, -13), at(12, -13), at(12, -32)], fill: "sun" }, text([W / 2, 130], "처음 화살표", 14)]);
  }],
  // 다각형
  [/^한 변의 길이가 (\d+)cm인 정(.)각형의 (?:모든 변|둘레)/, (m) => polygon(`정${m[2]}각형`, regular(SIDES[m[2]]), { sides: [`${m[1]}cm`], h: 190 })],
  [/^모든 변의 길이의 합이 \d+cm인 정(.)각형이/, (m) => polygon(`정${m[1]}각형`, regular(SIDES[m[1]]), { sides: ["?"], h: 190 })],
  [/^(.)각형에 그을 수 있는 대각선은/, (m) => polygon(`${m[1]}각형`, regular(SIDES[m[1]]), { h: 190 })],
  [/^(.)각형의 한 꼭짓점에서 그을 수 있는 대각선은/, (m) => {
    const f = polygon(`${m[1]}각형`, regular(SIDES[m[1]]), { h: 190 });
    if (f.kind === "draw" && f.shapes[0].t === "poly") f.shapes.push({ t: "circle", c: f.shapes[0].p[0], r: 7, fill: "brand", tone: "brand" });
    return f;
  }],
];

function strip(n: number, on: number): Figure {
  const w = (W - 20) / n;
  return draw("똑같이 나눈 띠", 74, Array.from({ length: n }, (_, i): Shape => ({ t: "poly", p: [[10 + i * w, 10], [10 + (i + 1) * w, 10], [10 + (i + 1) * w, 64], [10 + i * w, 64]], fill: i < on ? "sun" : "white" })));
}

/** 문제 글 → 보여 줄 글과 그림. 표는 글로 적힌 줄을 표로 바꾼다. */
export function withFigure(id: string, stem: string): { stem: string; figure: Figure | null } {
  if (!id.startsWith("math-")) return { stem, figure: null };
  for (const [re, make] of RULES) {
    const m = re.exec(stem);
    const figure = m && make(m);
    if (figure) return { stem: figure.kind === "table" ? stem.replace(/\n\n[^]+?\n\n/, "\n\n") : stem, figure };
  }
  return { stem, figure: null };
}
