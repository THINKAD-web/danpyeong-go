import { emoji3dSrc } from "@/lib/emoji3d";
import type { Reading } from "@/lib/face/readings";

/** 공유용 그림 — 얼굴 사진은 넣지 않는다 */
export async function drawFaceCard(r: Reading): Promise<File> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const font = getComputedStyle(document.body).fontFamily;
  await document.fonts?.ready;
  ctx.fillStyle = "#22227a";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 10;
  ctx.strokeRect(45, 45, W - 90, H - 90);
  ctx.textAlign = "center";
  const line = (text: string, y: number, size: number, color = "#fff") => {
    ctx.fillStyle = color;
    let s = size;
    do ctx.font = `700 ${s--}px ${font}`;
    while (ctx.measureText(text).width > W - 180 && s > 20);
    ctx.fillText(text, W / 2, y);
  };
  const img = new Image();
  img.src = emoji3dSrc(r.emoji);
  await img.decode();
  line("재미로 보는 공부 관상", 190, 52, "#fbbf24");
  ctx.drawImage(img, W / 2 - 200, 260, 400, 400);
  line("나는", 780, 48, "rgba(255,255,255,0.85)");
  line(r.title, 880, 88);
  line(r.text, 990, 46);
  line("너는 어떤 관상일까?", 1150, 46, "#fbbf24");
  line("danpyeonggo.kr/face", 1225, 44);
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"));
  return new File([blob], "단평GO_공부관상.png", { type: "image/png" });
}
