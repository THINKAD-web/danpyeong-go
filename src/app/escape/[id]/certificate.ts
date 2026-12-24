import { emoji3dSrc } from "@/lib/emoji3d";
import { formatTime, STAR_TITLES } from "@/lib/escape/engine";
import type { EscapeGame } from "@/lib/escape/types";

/** 탈출 인증서 그림 — 이름을 넣지 않아 그대로 공유해도 된다. 브라우저에서만 만들고 서버로 보내지 않는다 */
export async function drawCertificate(game: EscapeGame, stars: 1 | 2 | 3, sec: number): Promise<File> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const font = getComputedStyle(document.body).fontFamily;
  await document.fonts?.ready;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, game.colors[0]);
  bg.addColorStop(1, game.colors[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 10;
  ctx.strokeRect(45, 45, W - 90, H - 90);
  ctx.textAlign = "center";
  const line = (text: string, y: number, size: number, color = "#fff", weight = 700) => {
    ctx.fillStyle = color;
    let s = size;
    do ctx.font = `${weight} ${s--}px ${font}`;
    while (ctx.measureText(text).width > W - 180 && s > 20);
    ctx.fillText(text, W / 2, y);
  };
  line("탈출 인증서", 170, 56, "#fbbf24");
  const image = async (e: string) => {
    const img = new Image();
    img.src = emoji3dSrc(e);
    await img.decode();
    return img;
  };
  const [cover, guide, star] = await Promise.all([game.emoji, game.guide.emoji, "⭐"].map(image));
  ctx.drawImage(cover, W / 2 - 140, 205, 280, 280);
  ctx.drawImage(guide, W - 290, 310, 180, 180);
  line(game.title, 570, 86);
  line(`${game.grade}학년 방탈출`, 640, 40, "rgba(255,255,255,0.8)");
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = i < stars ? 1 : 0.2;
    ctx.drawImage(star, W / 2 - 210 + i * 150, 690, 120, 120);
  }
  ctx.globalAlpha = 1;
  line(STAR_TITLES[stars], 920, 72);
  line(`탈출 시간 ${formatTime(sec)}`, 1000, 48, "rgba(255,255,255,0.9)");
  line("너도 탈출할 수 있을까?", 1150, 46, "#fbbf24");
  line("danpyeonggo.kr/escape", 1225, 44);
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"));
  return new File([blob], `단평GO_탈출인증서_${game.title.replace(/\s/g, "")}.png`, { type: "image/png" });
}
