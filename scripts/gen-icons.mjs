// 앱 아이콘 생성. 로고 경로는 scripts/design/brand-logo-paths.json 하나만 쓴다.
// 실행: node scripts/gen-icons.mjs
import sharp from "sharp";
import { mkdirSync, readFileSync } from "fs";

const logo = JSON.parse(readFileSync(new URL("./design/brand-logo-paths.json", import.meta.url)));
const by = (c) => logo.paths.find((p) => p.c === c);
const draw = (p, color, t = p.t) =>
  `<path d="${p.d}" transform="${t}" fill="${color}" stroke="${color}" stroke-width="${p.w}" stroke-linejoin="round" fill-rule="evenodd"/>`;

/** 심볼 아이콘. scale: 그림이 차지하는 비율, radius: 모서리(0 이면 각진 사각형) */
const icon = (scale, radius) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f3f4fb"/></linearGradient>
    <linearGradient id="r" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#ff6b5e"/><stop offset="1" stop-color="#f03a47"/></linearGradient>
    <linearGradient id="b" gradientUnits="userSpaceOnUse" x1="-.3" y1=".3" x2=".8" y2="-.7"><stop stop-color="#2c46db"/><stop offset="1" stop-color="#5672ff"/></linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="${radius}" fill="url(#bg)"/>
  <g transform="translate(512 512) scale(${512 * scale})">${draw(by("RED"), "url(#r)", "")}${draw(by("CHK"), "url(#b)", "")}</g>
</svg>`);

mkdirSync("public/icons", { recursive: true });
const save = (svg, size, file) => sharp(svg).resize(size, size).png().toFile(`public/icons/${file}`);
await save(icon(0.74, 230), 192, "icon-192.png");
await save(icon(0.74, 230), 512, "icon-512.png");
// 안드로이드가 원·물방울로 잘라도 심볼이 안 잘리게 여백을 더 둔다
await save(icon(0.56, 0), 512, "icon-maskable-512.png");
await sharp(icon(0.7, 0)).resize(180, 180).flatten({ background: "#fff" }).png().toFile("public/icons/apple-touch-icon.png");
console.log("아이콘 생성 완료: public/icons/");
