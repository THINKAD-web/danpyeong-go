export type ResultCardInput = { label: string; title: string; score: number; correct: number; count: number; image: string; link?: string };

/** 공개 문제 결과 카드 그림 — 이름을 넣는 곳이 없어 그대로 보내도 된다. 브라우저에서만 만들고 서버로 보내지 않는다 */
export async function drawPracticeResultCard(input: ResultCardInput): Promise<File> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const font = getComputedStyle(document.body).fontFamily;
  await document.fonts?.ready;
  const img = new Image();
  img.src = input.image;
  await img.decode();

  ctx.fillStyle = "#3d5af1";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(50, 150, W - 100, H - 270, 48);
  ctx.fill();

  const line = (text: string, y: number, size: number, color: string) => {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    let s = size;
    do ctx.font = `700 ${s--}px ${font}`;
    while (ctx.measureText(text).width > W - 200 && s > 24);
    ctx.fillText(text, W / 2, y);
  };
  line("단평GO 공부 결과", 105, 52, "#fff");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(W / 2 - 200, 200, 400, 400, 40);
  ctx.clip();
  ctx.drawImage(img, W / 2 - 200, 200, 400, 400);
  ctx.restore();
  line(input.label, 685, 40, "#3d5af1");
  line(input.title, 755, 58, "#1a1a2e");
  line(`${input.score}점`, 960, 190, "#3d5af1");
  line(`${input.count}문항 중 ${input.correct}문항 정답`, 1055, 46, "#1a1a2e");
  const d = new Date();
  line(`${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`, 1150, 36, "#5f5f6d");
  line(input.link ?? "danpyeonggo.kr/practice", 1290, 42, "#fff");

  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"));
  return new File([blob], "단평GO_결과카드.png", { type: "image/png" });
}
