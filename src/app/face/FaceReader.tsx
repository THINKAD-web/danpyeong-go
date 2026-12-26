"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { Emoji3D } from "@/components/Emoji3D";
import { findFaces, loadFaceReader } from "@/lib/face/detect";
import { FEATURES, measureFace, readFace, type FaceResult, type Point } from "@/lib/face/measure";
import { FEATURE_NAME, READINGS } from "@/lib/face/readings";
import { drawFaceCard } from "./card";

const MAX = 960;

async function toCanvas(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 얼굴 둘레만 잘라 점을 찍어 보여 준다 */
function paint(target: HTMLCanvasElement, src: HTMLCanvasElement, points: Point[]) {
  const xs = points.map((p) => p.x * src.width);
  const ys = points.map((p) => p.y * src.height);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.5;
  const S = 480;
  target.width = target.height = S;
  const ctx = target.getContext("2d")!;
  ctx.fillStyle = "#22227a";
  ctx.fillRect(0, 0, S, S);
  const k = S / size;
  ctx.drawImage(src, (size / 2 - cx) * k, (size / 2 - cy) * k, src.width * k, src.height * k);
  ctx.fillStyle = "rgba(251,191,36,0.9)";
  for (let i = 0; i < points.length; i += 3) {
    ctx.beginPath();
    ctx.arc((xs[i] - cx + size / 2) * k, (ys[i] - cy + size / 2) * k, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function FaceReader() {
  const [phase, setPhase] = useState<"ready" | "busy" | "done">("ready");
  const [error, setError] = useState("");
  const [shareMsg, setShareMsg] = useState("");
  const [result, setResult] = useState<FaceResult | null>(null);
  const view = useRef<HTMLCanvasElement>(null);
  const kept = useRef<{ src: HTMLCanvasElement; points: Point[] } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "done" || !view.current || !kept.current) return;
    paint(view.current, kept.current.src, kept.current.points);
    kept.current = null; // 원본 사진은 더 들고 있지 않는다
    top.current?.scrollIntoView({ block: "start" });
  }, [phase]);

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 동작하게
    if (!file) return;
    setError("");
    setShareMsg("");
    setPhase("busy");
    const stop = (msg: string) => {
      setError(msg);
      setPhase("ready");
    };
    let src: HTMLCanvasElement;
    try {
      src = await toCanvas(file);
    } catch {
      return stop("이 사진은 열 수 없어요. 다른 사진(JPG·PNG)을 골라 주세요.");
    }
    try {
      await loadFaceReader();
      await new Promise((r) => setTimeout(r, 50)); // 계산하는 동안 멈추기 전에 "보는 중" 화면을 먼저 그린다
      const faces = await findFaces(src);
      if (!faces.length) return stop("얼굴을 찾지 못했어요. 밝은 곳에서 얼굴이 크게 나온 사진을 골라 주세요.");
      if (faces.length > 1) return stop("여러 명이 보여요. 한 사람만 나온 사진을 골라 주세요.");
      const m = measureFace(faces[0], src.width, src.height);
      if (!m) return stop("옆을 보고 있어요. 앞을 바라보는 사진을 골라 주세요.");
      kept.current = { src, points: faces[0] };
      setResult(readFace(m));
      setPhase("done");
    } catch (err) {
      console.error("[face]", err);
      stop("관상을 볼 준비를 하지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요. 오래된 기기에서는 안 될 수 있어요.");
    }
  }

  const main = result && READINGS[result.main][result.levels[result.main]];

  async function share() {
    if (!main) return;
    try {
      const file = await drawFaceCard(main);
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text: `나는 '${main.title}' 관상! danpyeonggo.kr/face` });
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setShareMsg("결과 그림을 저장했어요.");
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setShareMsg("그림을 만들지 못했어요. 화면을 캡처해 주세요.");
    }
  }

  const button = "app-press flex min-h-[56px] w-full cursor-pointer items-center justify-center rounded-2xl px-5 text-lg font-bold focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand";
  const picker = (label: string, className: string, camera?: boolean) => (
    <label className={`${button} ${className}`}>
      {label}
      <input type="file" accept="image/*" {...(camera && { capture: "user" as const })} onChange={pick} className="sr-only" />
    </label>
  );

  return (
    <div ref={top} className="scroll-mt-20">
      {phase === "busy" && (
        <div role="status" className="rounded-3xl bg-brandink p-10 text-center text-white">
          <Emoji3D eager e="🔍" className="escape-bob mx-auto !block h-28 w-28" />
          <p className="mt-4 text-xl font-bold">관상을 보는 중이에요…</p>
          <p className="mt-1 text-sm text-white/85">처음 한 번은 조금 걸릴 수 있어요.</p>
        </div>
      )}

      {phase === "ready" && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
            <p className="flex items-center gap-3 font-bold"><Emoji3D e="🔒" className="h-10 w-10" />사진은 이 기기 밖으로 나가지 않아요</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink/80">
              <li>서버에 올리거나 저장하지 않아요. 화면을 닫으면 사라져요.</li>
              <li>재미로 보는 거예요. 진짜 성격이나 실력, 미래를 알려 주지 않아요.</li>
              <li>친구나 다른 사람 사진은 꼭 허락을 받고 써요.</li>
            </ul>
          </div>
          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 font-bold text-red-700">{error}</p>}
          <div className="space-y-3">
            <div className="hidden [@media(pointer:coarse)]:block">{picker("카메라로 찍기", "bg-brand text-white", true)}</div>
            {picker("사진 고르기", "border-2 border-ink/20 bg-white")}
          </div>
          <p className="text-center text-sm text-ink/70">앞을 보고, 얼굴이 크게 나온 사진이 좋아요.</p>
        </div>
      )}

      {phase === "done" && result && main && (
        <div className="space-y-4">
          <section aria-live="polite" className="overflow-hidden rounded-3xl bg-brandink text-center text-white">
            <div className="flex items-end justify-center gap-3 px-5 pt-6">
              <canvas ref={view} role="img" aria-label="고른 사진의 얼굴" className="h-36 w-36 rounded-3xl ring-4 ring-sun" />
              <Emoji3D eager e={main.emoji} className="escape-pop h-32 w-32 drop-shadow-2xl" />
            </div>
            <div className="p-5 pb-7">
              <p className="font-bold text-sun">당신의 관상은</p>
              <h2 className="mt-1 break-keep font-display text-3xl font-bold [text-wrap:balance] sm:text-4xl">{main.title}</h2>
              <p className="mt-2 text-lg">{main.text}</p>
            </div>
          </section>
          <section className="rounded-3xl bg-sun/25 p-5">
            <h3 className="flex items-center gap-2 font-bold"><Emoji3D e="⭐" className="h-7 w-7" />오늘의 공부 비법</h3>
            <p className="mt-1.5 leading-relaxed">{main.tip}</p>
          </section>
          <ul className="divide-y divide-ink/10 rounded-3xl bg-white px-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
            {FEATURES.filter((f) => f !== result.main).map((f) => {
              const r = READINGS[f][result.levels[f]];
              return (
                <li key={f} className="flex items-center gap-4 py-4">
                  <Emoji3D e={r.emoji} className="h-12 w-12" />
                  <div><h3 className="text-sm text-ink/70">{FEATURE_NAME[f]}</h3><p className="font-bold">{r.title}</p><p className="text-sm leading-relaxed text-ink/80">{r.text}</p></div>
                </li>
              );
            })}
          </ul>
          <p className="text-center text-sm text-ink/70">눈·코·입 사이의 비율을 재서 고른 응원 글이에요. 재미로만 봐 주세요!</p>
          <button type="button" onClick={share} className={`${button} bg-sun text-ink`}>결과 자랑하기 (사진은 빼고)</button>
          {shareMsg && <p role="status" className="text-center text-sm font-bold">{shareMsg}</p>}
          <button type="button" onClick={() => { setResult(null); setPhase("ready"); }} className={`${button} border-2 border-ink/20 bg-white`}>다른 사진으로 보기</button>
          <Link href="/practice" className={`${button} text-brand`}>문제 풀러 가기</Link>
        </div>
      )}
    </div>
  );
}
