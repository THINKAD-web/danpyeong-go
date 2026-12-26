// 6학년 수학 문제 그림 — 규칙은 question-figure.ts 가 다른 학년 규칙보다 먼저 살핀다
import { add, box, dir, draw, type Figure, mark, polygon, type Pt, rect, regular, type Shape, text, W } from "./figure-kit";

const NAMED: Record<string, number> = { 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8 };
/** 타원의 한 부분 (각도는 dir 과 같은 방향) */
const oval = (c: Pt, rx: number, ry: number, from = 0, to = 360): Pt[] => Array.from({ length: 41 }, (_, i) => { const u = dir(from + ((to - from) * i) / 40); return [c[0] + u[0] * rx, c[1] + u[1] * ry]; });
const disk = (c: Pt, rx: number, ry: number, fill: "soft" | "white" = "white"): Shape => ({ t: "poly", p: oval(c, rx, ry), fill });
const dot = (c: Pt): Shape => ({ t: "circle", c, r: 3.5, fill: "ink" });
const blue = (a: Pt, b: Pt, dash = false): Shape => ({ t: "line", p: [a, b], tone: "brand", w: 2.5, dash });
/** 양 끝에 눈금이 있는 길이 표시선 (가로 또는 세로) */
const measure = (a: Pt, b: Pt, label: string, at: Pt): Shape[] => {
  const [dx, dy] = a[1] === b[1] ? [0, 6] : [6, 0];
  return [{ t: "line", p: [a, b], w: 1.5 }, ...[a, b].map((v): Shape => ({ t: "line", p: [[v[0] - dx, v[1] - dy], [v[0] + dx, v[1] + dy]], w: 1.5 })), mark(at, label, 15)];
};

/** 정n각형을 밑면으로 하는 각기둥·각뿔의 겨냥도. 뒤쪽 모서리는 점선 */
function solid(n: number, side: number, height: number, pyramid: boolean, sideLabel?: string, heightLabel?: string, bases = false): Figure {
  const R = 1 / (2 * Math.sin(Math.PI / n)), k = Math.min(150 / (2 * R * side), 150 / (height + (pyramid ? 0.3 : 0.6) * R * side));
  const lean = n === 5 ? 0.5 : 0.28; // 옆면이 선처럼 얇아지지 않는 기울기
  const flat = regular(n).map(([x, y]): Pt => [(x * R * side - y * R * side * lean) * k, y * R * side * 0.36 * k]); // 비스듬히 내려다본 밑면
  const top = Math.min(...flat.map((p) => p[1])), low = Math.max(...flat.map((p) => p[1])), tall = height * k;
  const y0 = 18 + tall + (pyramid ? 0 : -top), mid = (Math.min(...flat.map((p) => p[0])) + Math.max(...flat.map((p) => p[0]))) / 2;
  const base = flat.map(([x, y]): Pt => [W / 2 + x - mid, y0 + y]), lid = base.map(([x, y]): Pt => (pyramid ? [W / 2 - mid, y0 - tall] : [x, y - tall]));
  const cross = (i: number) => { const a = base[i], b = base[(i + 1) % n], c = lid[i]; return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); };
  const seen = base.map((_, i) => cross(i) * cross(0) > 0); // 첫 변은 늘 앞쪽
  const shapes: Shape[] = [];
  base.forEach((a, i) => { const j = (i + 1) % n; if (seen[i]) shapes.push({ t: "poly", p: pyramid ? [a, base[j], lid[0]] : [a, base[j], lid[j], lid[i]], fill: i ? "white" : "soft" }); });
  if (!pyramid) shapes.push({ t: "poly", p: lid, fill: bases ? "sun" : "white" });
  base.forEach((a, i) => {
    if (!seen[i]) shapes.push({ t: "line", p: [a, base[(i + 1) % n]], w: 1.5, dash: true });
    if (!seen[i] && !seen[(i + n - 1) % n]) shapes.push({ t: "line", p: [a, lid[i]], w: 1.5, dash: true });
  });
  if (sideLabel) shapes.push(mark([(base[0][0] + base[1][0]) / 2, base[0][1] + 17], sideLabel, 16));
  const r = base.reduce((m, p, i) => (p[0] > base[m][0] ? i : m), 0);
  if (heightLabel) shapes.push(mark([(base[r][0] + lid[r][0]) / 2 + (pyramid ? 30 : 28), (base[r][1] + lid[r][1]) / 2 - (pyramid ? 6 : 0)], heightLabel, 16));
  return draw(pyramid ? "각뿔" : "각기둥", y0 + low + 32, shapes);
}

/** 각기둥의 전개도: 옆면 n개를 이어 붙이고 둘째 옆면의 위아래에 밑면을 붙인다 */
function prismNet(n: number, a: number, h: number): Figure {
  const one = regular(n), len = 2 * Math.sin(Math.PI / n), deep = (Math.max(...one.map((p) => p[1])) - Math.min(...one.map((p) => p[1]))) / len;
  const k = Math.min(236 / (n * a), 210 / (h + 2 * deep * a)), w = a * k, t = h * k, x = (W - n * w) / 2 + 12, y = 12 + deep * w;
  const cap = (up: number, at: number) => one.map(([u, v]): Pt => [x + 1.5 * w + (u / len) * w, at + up * ((v - one[0][1]) / len) * w]);
  return draw("각기둥의 전개도", y + t + deep * w + 12, [
    ...Array.from({ length: n }, (_, i): Shape => ({ t: "poly", p: rect(w, t).map(([u, v]): Pt => [x + i * w + u, y + t + v]), fill: "soft" })),
    { t: "poly", p: cap(1, y), fill: "white" }, { t: "poly", p: cap(-1, y + t), fill: "white" },
    mark([x + (n - 0.5) * w, y + t + 16], `${a}cm`, 15), mark([x - 24, y + t / 2], `${h}cm`, 15),
  ]);
}

const FILL = ["soft", "sun", "white", "grid"] as const;
type Part = { name: string; v: number; label: string };
/** "사과 30%, 딸기 □%, …" → 항목. □ 는 나머지 비율로 그리고 "?" 로 적는다 */
const partsOf = (s: string): Part[] => {
  const p = s.split(", ").map((c) => /^(\S+) (\d+|□)%$/.exec(c)!), rest = 100 - p.reduce((t, m) => t + (m[2] === "□" ? 0 : +m[2]), 0);
  return p.map((m) => ({ name: m[1], v: m[2] === "□" ? rest : +m[2], label: m[2] === "□" ? "?" : `${m[2]}%` }));
};
function band(parts: Part[]): Figure {
  let x = 10;
  return draw("띠그래프", 92, parts.flatMap((p, i) => {
    const w = p.v * 3, at = x;
    x += w;
    return [{ t: "poly", p: [[at, 14], [at + w, 14], [at + w, 78], [at, 78]], fill: FILL[i] }, text([at + w / 2, 36], p.name, 13), mark([at + w / 2, 57], p.label, p.label === "?" ? 18 : 13)] as Shape[];
  }));
}
function pie(parts: Part[]): Figure {
  const c: Pt = [W / 2, 100], R = 90;
  let from = 90;
  const labels: Shape[] = [];
  const slices = parts.map((p, i): Shape => {
    const turn = p.v * 3.6, at = add(c, dir(from - turn / 2), R * (p.v > 10 ? 0.64 : 0.76)), a = from;
    from -= turn;
    labels.push(text([at[0], at[1] - 8], p.name, 13), mark([at[0], at[1] + 9], p.label, p.label === "?" ? 18 : 13));
    return { t: "poly", p: [c, ...Array.from({ length: 31 }, (_, j) => add(c, dir(a - (turn * j) / 30), R))], fill: FILL[i] };
  });
  return draw("원그래프", 200, [...slices, ...labels]);
}

/** 위에서 본 모양의 각 자리에 쌓은 수만큼 쌓기나무를 쌓은 그림. rows 는 뒷줄부터 */
function cubes(rows: number[][]): Figure {
  const deep = rows.length, wide = rows[0].length, high = Math.max(...rows.flat());
  const s = Math.min(38, 200 / (wide + deep * 0.5), 170 / (high + deep * 0.4)), dx = s * 0.5, dy = s * 0.4;
  const x0 = (W - wide * s - deep * dx) / 2, y0 = 12 + high * s + deep * dy;
  const f = (c: number, l: number, d: number): Pt => [x0 + c * s + d * dx, y0 - l * s - d * dy];
  const shapes: Shape[] = [];
  rows.forEach((row, r) => { // 뒤에서 앞으로, 왼쪽에서 오른쪽으로 쌓아 앞의 것이 뒤의 것을 가린다
    const d = deep - 1 - r;
    row.forEach((h, c) => {
      for (let l = 0; l < h; l++) {
        if ((rows[r + 1]?.[c] ?? 0) <= l) shapes.push({ t: "poly", p: [f(c, l, d), f(c + 1, l, d), f(c + 1, l + 1, d), f(c, l + 1, d)], fill: "soft" });
        if ((row[c + 1] ?? 0) <= l) shapes.push({ t: "poly", p: [f(c + 1, l, d), f(c + 1, l, d + 1), f(c + 1, l + 1, d + 1), f(c + 1, l + 1, d)], fill: "grid" });
      }
      shapes.push({ t: "poly", p: [f(c, h, d), f(c + 1, h, d), f(c + 1, h, d + 1), f(c, h, d + 1)], fill: "white" });
    });
  });
  return draw("쌓기나무", y0 + 34, [...shapes, text([x0 + (wide * s) / 2, y0 + 18], "앞", 15)]);
}
/** 위에서 본 모양의 칸에 쌓은 수를 적은 그림 */
function plan(rows: string[][]): Figure {
  const s = 44, wide = rows[0].length, x = (W - wide * s) / 2;
  return draw("위에서 본 모양", rows.length * s + 64, [
    text([W / 2, 14], "위에서 본 모양", 14),
    ...rows.flatMap((row, r) => row.flatMap((v, c): Shape[] => [{ t: "poly", p: rect(s, s).map(([a, b]): Pt => [x + c * s + a, 30 + (r + 1) * s + b]), fill: "soft" }, mark([x + (c + 0.5) * s, 30 + (r + 0.5) * s], v === "□" ? "?" : v, 18)])),
    text([W / 2, rows.length * s + 48], "앞", 15), text([x + wide * s + 42, 30 + (rows.length * s) / 2], "오른쪽 옆", 13),
  ]);
}
/** 앞·옆에서 본 모양 */
function views(front: number[], side: number[]): Figure {
  const s = 28, high = Math.max(...front, ...side), y = 12 + high * s, gap = 56, x = (W - (front.length + side.length) * s - gap) / 2;
  const at = (x0: number, v: number[]) => v.flatMap((h, c) => Array.from({ length: h }, (_, l): Shape => ({ t: "poly", p: rect(s, s).map(([a, b]): Pt => [x0 + c * s + a, y - l * s + b]), fill: "soft" })));
  const x2 = x + front.length * s + gap;
  return draw("앞과 옆에서 본 모양", y + 30, [...at(x, front), ...at(x2, side), text([x + (front.length * s) / 2, y + 17], "앞", 14), text([x2 + (side.length * s) / 2, y + 17], "오른쪽 옆", 14)]);
}
const rowsOf = (s: string) => s.split("\n").map((l) => l.split(": ")[1].split(", "));

function circle(label: string, diameter: boolean, more: Shape[] = []): Figure {
  const c: Pt = [W / 2, 88], R = 76;
  return draw("원", 176, [{ t: "circle", c, r: R, fill: "soft" }, ...more, blue(diameter ? [c[0] - R, c[1]] : c, [c[0] + R, c[1]]), dot(c), mark([c[0] + (diameter ? 0 : R / 2), c[1] - 15], label, 16)]);
}
function ring(a: number, b: number): Figure {
  const c: Pt = [W / 2, 96], R = 84, r = (R * b) / a, v = dir(-40);
  return draw("원을 오려 낸 종이", 192, [{ t: "circle", c, r: R, fill: "soft" }, { t: "circle", c, r, fill: "white" }, blue(c, add(c, v, R)), blue(c, [c[0] - r, c[1]]), dot(c), mark([c[0] - r / 2, c[1] - 13], `${b}cm`, 14), mark(add(c, v, R + 22), `${a}cm`, 14)]);
}

/** 원기둥. 밑면의 반지름은 윗면에, 높이는 오른쪽에 적는다 */
function cylinder(r: number, h: number, radius?: string, height?: string): Figure {
  const k = Math.min(78 / r, 150 / (h + 0.6 * r)), rx = r * k, ry = rx * 0.3, t = h * k, top: Pt = [W / 2, 28 + ry], low: Pt = [W / 2, top[1] + t];
  return draw("원기둥", low[1] + ry + 12, [
    { t: "poly", p: [...oval(low, rx, ry, 180, 360), ...oval(top, rx, ry, 0, -180)], fill: "soft" }, disk(top, rx, ry), { t: "line", p: oval(low, rx, ry, 0, 180), w: 1.5, dash: true },
    ...(radius ? [blue(top, [top[0] + rx, top[1]]), dot(top), mark([top[0] + rx / 2, top[1] - ry - 14], radius, 15)] : []),
    ...(height ? measure([top[0] + rx + 14, top[1]], [top[0] + rx + 14, low[1]], height, [top[0] + rx + 44, (top[1] + low[1]) / 2]) : []),
  ]);
}
function cone(r: number, h: number, radius?: string, height?: string, slant?: string): Figure {
  const k = Math.min(78 / r, 150 / (h + 0.3 * r)), rx = r * k, ry = rx * 0.26, tip: Pt = [W / 2, 12], c: Pt = [W / 2, 12 + h * k];
  const side: Pt = [c[0] + rx, c[1]], x = c[0] - rx - 14;
  return draw("원뿔", c[1] + ry + 30, [
    { t: "poly", p: [tip, ...oval(c, rx, ry, 180, 360)], fill: "soft" }, { t: "line", p: oval(c, rx, ry, 0, 180), w: 1.5, dash: true },
    ...(height ? [blue(tip, c, true), ...measure([x, tip[1]], [x, c[1]], height, [x - 28, (tip[1] + c[1]) / 2])] : []),
    ...(radius ? [blue(c, side), dot(c), mark([c[0] + rx / 2, c[1] + ry + 15], radius, 15)] : []),
    ...(slant ? [{ t: "line", p: [tip, side], tone: "brand", w: 3.5 } as Shape, mark([(tip[0] + side[0]) / 2 + 30, (tip[1] + side[1]) / 2 - 6], slant, 16)] : []),
  ]);
}
function sphere(radius?: string): Figure {
  const c: Pt = [W / 2, 88], R = 76;
  return draw("구", 176, [{ t: "circle", c, r: R, fill: "soft" }, { t: "line", p: oval(c, R, 20, 180, 360), w: 1.5 }, { t: "line", p: oval(c, R, 20, 0, 180), w: 1.5, dash: true }, ...(radius ? [blue(c, add(c, dir(50), R)), dot(c), mark([c[0] + 4, c[1] - 40], radius, 15)] : [])]);
}
/** 원기둥의 전개도 */
function cylinderNet(r: number, h: number, radius: string, height: string, width?: string): Figure {
  const k = Math.min(226 / (2 * Math.PI * r), 190 / (h + 4 * r)), R = r * k, w = 2 * Math.PI * R, t = Math.max(h * k, 20), x = (W - w) / 2 + 14, y = 10 + 2 * R, c1: Pt = [x + w / 2, y - R], c2: Pt = [x + w / 2, y + t + R];
  return draw("원기둥의 전개도", y + t + 2 * R + 10, [
    { t: "poly", p: rect(w, t).map(([a, b]): Pt => [x + a, y + t + b]), fill: "soft" }, ...[c1, c2].map((c): Shape => ({ t: "circle", c, r: R, fill: "white" })),
    blue(c1, [c1[0] + R, c1[1]]), dot(c1), mark([c1[0] + R + 26, c1[1]], radius, 15), mark([x - 24, y + t / 2], height, 15), ...(width ? [mark([x + w * 0.86, y + t + 17], width, 15)] : []),
  ]);
}
/** 한 바퀴 돌리기 전의 평면도형과 회전축 */
function spin(name: string, p: Pt[], h: number, labels: Shape[]): Figure {
  const x = 120;
  return draw(name, h, [{ t: "poly", p: p.map(([a, b]): Pt => [x + a, b]), fill: "soft" }, blue([x, 10], [x, h - 24], true), { t: "line", p: oval([x, 20], 20, 6, 150, 390), w: 2 }, { t: "line", p: [[x + 12, 9], [x + 17, 17], [x + 25, 11]], w: 2 }, ...labels]);
}

function gears(a: number, b: number): Figure { // ㉮ 가 a번 도는 동안 ㉯ 는 b번 → 톱니 수의 비는 b : a
  const m = Math.ceil(9 / Math.min(a, b)), [t1, t2] = [b * m, a * m], k = 136 / (t1 + t2), [r1, r2] = [t1 * k, t2 * k], y = Math.max(r1, r2) + 14, x1 = (W - 2 * (r1 + r2)) / 2 + r1;
  const gear = (c: Pt, r: number, t: number, start: number): Shape[] => {
    const d = Math.min(5, r * 0.18), step = 360 / t;
    return [{ t: "poly", p: Array.from({ length: t }, (_, i) => [[-0.3, d], [-0.15, -d], [0.15, -d], [0.3, d]].map(([o, q]) => add(c, dir(start + (i + 0.5 + o) * step), r - q))).flat(), fill: "soft" }];
  };
  const c1: Pt = [x1, y], c2: Pt = [x1 + r1 + r2, y];
  return draw("맞물린 톱니바퀴", 2 * y, [...gear(c1, r1, t1, -180 / t1), ...gear(c2, r2, t2, 180), text(c1, "㉮", 18), text(c2, "㉯", 18)]);
}

/** 전체를 똑같이 n 도막으로 나눈 띠 */
function pieces(n: number, whole: string): Figure {
  const x = 20, w = 280 / n;
  return draw("똑같이 나눈 끈", 104, [...measure([x, 34], [300, 34], whole, [W / 2, 16]), ...Array.from({ length: n }, (_, i): Shape => ({ t: "poly", p: [[x + i * w, 48], [x + (i + 1) * w, 48], [x + (i + 1) * w, 72], [x + i * w, 72]], fill: i ? "white" : "sun" })), mark([x + w / 2, 89], "?", 17)]);
}
/** 넓이와 가로를 아는 직사각형. 세로는 짐작할 수 없게 정해진 모양으로 그린다 */
function rectArea(area: string, base: string): Figure {
  const f = polygon("직사각형", rect(1.6, 1), { sides: [base, "?"], h: 176 });
  if (f.kind === "draw") f.shapes.push(text([W / 2, 88], area, 16));
  return f;
}

const NUM = String.raw`(?:\d+[과와] )?\d+\/\d+|\d+(?:\.\d+)?`;
export const RULES_6: [RegExp, (m: RegExpExecArray) => Figure | null][] = [
  // 나눗셈
  [new RegExp(`^넓이가 (${NUM})(m|cm)²이고 가로가 (${NUM})(?:m|cm)인 직사각형`), (m) => rectArea(`${m[1]}${m[2]}²`, `${m[3]}${m[2]}`)],
  [new RegExp(`^둘레가 (?:${NUM})(?:m|cm)인 (정[삼사오육팔]각형)이`), (m) => polygon(m[1], regular(NAMED[m[1][1]]), { h: 180, sides: ["?"] })],
  [/^길이가 (\S+m)인 (?:끈|철사)[을를] 똑같이 (\d+)도막/, (m) => pieces(+m[2], m[1])],
  // 각기둥과 각뿔
  [/^각기둥에서 서로 평행하고 합동인 두 면을/, () => solid(5, 4, 6, false, undefined, undefined, true)],
  [/^밑면의 모양이 ([삼사오육칠팔])각형인 각/, (m) => { const f = polygon("밑면", regular(NAMED[m[1]]), { h: 160 }); if (f.kind === "draw") f.shapes.push(text([W / 2, 80], "밑면", 16)); return f; }],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정([삼사오육])각형이고, 높이가 (\d+)cm인 각기둥이/, (m) => solid(NAMED[m[2]], +m[1], +m[3], false, `${m[1]}cm`, `${m[3]}cm`)],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정([삼사오육])각형이고, 높이가 (\d+)cm인 각기둥의 전개도/, (m) => prismNet(NAMED[m[2]], +m[1], +m[3])],
  [/^밑면이 한 변의 길이가 (\d+)cm인 정([삼사오육])각형이고, 옆면이 모두 두 변의 길이가 (\d+)cm/, (m) => {
    const n = NAMED[m[2]], R = +m[1] / (2 * Math.sin(Math.PI / n));
    return solid(n, +m[1], Math.sqrt((+m[3]) ** 2 - R * R), true, `${m[1]}cm`, `${m[3]}cm`);
  }],
  // 비율과 그래프
  [/^공 던지기 놀이에서 (\S+?)(?:이?[은는]) (\d+)번 중 (\d+)번, (\S+?)(?:이?[은는]) (\d+)번 중 (\d+)번/, (m) => ({ kind: "table", name: "공 던지기 기록", rows: [["이름", m[1], m[4]], ["던진 횟수", `${m[2]}번`, `${m[5]}번`], ["성공한 횟수", `${m[3]}번`, `${m[6]}번`]] })],
  [/나타낸 (띠|원)그래프입니다\.\n\n(.+)\n\n/, (m) => (m[1] === "띠" ? band : pie)(partsOf(m[2]))],
  [/^전체 길이가 (\d+)cm인 띠그래프에서 (\S+)의 비율이 (\d+)%/, (m) => {
    const w = +m[3] * 2.8;
    return draw("띠그래프", 128, [...measure([20, 34], [300, 34], `${m[1]}cm`, [W / 2, 16]), { t: "poly", p: [[20, 48], [300, 48], [300, 92], [20, 92]], fill: "white" }, { t: "poly", p: [[20, 48], [20 + w, 48], [20 + w, 92], [20, 92]], fill: "sun" }, text([20 + w / 2, 62], m[2], 13), text([20 + w / 2, 79], `${m[3]}%`, 13), mark([20 + w / 2, 110], "?", 17)]);
  }],
  // 겉넓이와 부피
  [/^부피가 1cm³인 쌓기나무를 가로에 (\d+)개, 세로에 (\d+)개씩 놓고 (\d+)층/, (m) => cubes(Array.from({ length: +m[2] }, () => Array<number>(+m[1]).fill(+m[3])))],
  [/^한 밑면의 넓이가 (\d+cm²)이고 높이가 (\d+cm)인 직육면체/, (m) => { const f = box(3, 3, 2, [undefined, undefined, m[2]]); if (f.kind === "draw") { const p = f.shapes[1]; f.shapes = f.shapes.filter((s) => s.t !== "line"); if (p.t === "poly") f.shapes.push(text([(p.p[0][0] + p.p[2][0]) / 2, (p.p[0][1] + p.p[2][1]) / 2], m[1], 15)); } return f; }],
  [/^부피가 \d+cm³이고 가로가 (\d+)cm, 세로가 (\d+)cm인 직육면체/, (m) => box(+m[1], +m[2], (+m[1] + +m[2]) / 2, [`${m[1]}cm`, `${m[2]}cm`, "?"])],
  [/^겉넓이가 \d+cm²인 정육면체/, () => box(1, 1, 1, ["?"], "정육면체")],
  // 공간과 입체
  [/^쌓기나무를 쌓고 각 자리에 쌓은 개수를 왼쪽부터 차례로 적었습니다\.\n\n([^]+?)\n\n(.+)$/, (m) => (/□|이 모양을/.test(m[0]) ? plan(rowsOf(m[1])) : cubes(rowsOf(m[1]).map((r) => r.map(Number))))],
  [/\n\n앞에서 본 모양: 왼쪽부터 (.+)\n오른쪽 옆에서 본 모양: 왼쪽부터 (.+)\n\n/, (m) => views(...([m[1], m[2]].map((s) => s.split(", ").map((c) => parseInt(c))) as [number[], number[]]))],
  [/^쌓기나무를 가로, 세로, 높이에 (\d)개씩 쌓아 정육면체를/, (m) => cubes(Array.from({ length: +m[1] }, () => Array<number>(+m[1]).fill(+m[1])))],
  // 비례식
  [/^맞물려 돌아가는 두 톱니바퀴 ㉮와 ㉯가 있습니다\. ㉮가 (\d+)번 도는 동안 ㉯는 (\d+)번/, (m) => gears(+m[1], +m[2])],
  // 원
  [/^지름이 (\d+cm)인 (?:원의 (?:원주|넓이)|굴렁쇠)/, (m) => circle(m[1], true)],
  [/^반지름이 (\d+cm)인 원(?:의 (?:원주|넓이)|이 있습니다)/, (m) => circle(m[1], false)],
  [/^원주가 \S+cm인 원의 (반?)지름은/, (m) => circle("?", !m[1])],
  [/^한 변의 길이가 (\d+cm)인 정사각형 안에 그릴 수 있는 가장 큰 원/, (m) => draw("정사각형 안의 원", 186, [{ t: "poly", p: [[80, 6], [230, 6], [230, 156], [80, 156]], fill: "white" }, { t: "circle", c: [155, 81], r: 75, fill: "soft" }, mark([155, 173], m[1], 16)])],
  [/^반지름이 (\d+)cm인 원 모양의 종이에서 반지름이 (\d+)cm인 원을/, (m) => ring(+m[1], +m[2])],
  [/^반지름이 (\d+cm)인 원을 지름을 따라 반으로/, (m) => { const c: Pt = [W / 2, 116]; return draw("반원", 146, [{ t: "poly", p: oval(c, 100, 100, 0, 180), fill: "soft" }, blue(c, [260, 116]), dot(c), mark([210, 133], m[1], 16)]); }],
  // 원기둥, 원뿔, 구
  [/^서로 평행하고 합동인 두 원을 밑면으로/, () => cylinder(3, 5)],
  [/^원뿔에서 원뿔의 꼭짓점과 밑면인 원의 둘레/, () => cone(3, 5, undefined, undefined, "?")],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm인 원기둥의 전개도에서 옆면의 (가로|넓이)/, (m) => cylinderNet(+m[1], +m[2], `${m[1]}cm`, `${m[2]}cm`, m[3] === "가로" ? "?" : undefined)],
  [/^옆면의 가로가 (\S+cm), 세로가 (\d+cm)인 원기둥의 전개도/, (m) => cylinderNet(1, 2, "?", m[2], m[1])],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm인 원기둥/, (m) => cylinder(+m[1], +m[2], `${m[1]}cm`, `${m[2]}cm`)],
  [/^밑면의 반지름이 (\d+)cm, 높이가 (\d+)cm(?:, 모선의 길이가 (\d+cm))?인 원뿔/, (m) => cone(+m[1], +m[2], `${m[1]}cm`, `${m[2]}cm`, m[3])],
  [/^반지름이 (\d+cm)인 구를/, (m) => sphere(m[1])],
  [/^가로가 (\d+)cm, 세로가 (\d+)cm인 직사각형을 세로를 축으로/, (m) => { const k = Math.min(110 / +m[1], 140 / +m[2]), a = +m[1] * k, h = +m[2] * k; return spin("돌리기 전의 직사각형", [[0, 36], [a, 36], [a, 36 + h], [0, 36 + h]], h + 70, [mark([120 + a / 2, h + 53], `${m[1]}cm`, 15), mark([120 + a + 28, 36 + h / 2], `${m[2]}cm`, 15)]); }],
  [/^밑변의 길이가 (\d+)cm, 높이가 (\d+)cm인 직각삼각형을 높이를 축으로/, (m) => { const k = Math.min(110 / +m[1], 140 / +m[2]), a = +m[1] * k, h = +m[2] * k; return spin("돌리기 전의 직각삼각형", [[0, 36], [a, 36 + h], [0, 36 + h]], h + 70, [mark([120 + a / 2, h + 53], `${m[1]}cm`, 15), mark([88, 36 + h / 2], `${m[2]}cm`, 15)]); }],
  [/^지름이 (\d+cm)인 반원을 지름을 축으로/, (m) => spin("돌리기 전의 반원", oval([0, 106], 70, 70, 90, -90), 208, [mark([88, 106], m[1], 15)])],
];
