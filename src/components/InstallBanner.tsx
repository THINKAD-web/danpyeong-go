"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AppIcon } from "./AppIcons";

const DISMISS_KEY = "dpg-install-dismissed-v1";

type InstallPromptEvent = Event & { prompt: () => Promise<void> };

/** 폰 브라우저로 들어온 사람에게 홈 화면 추가를 안내한다. 이미 앱으로 열었거나 닫은 적이 있으면 보이지 않는다. */
export function InstallBanner() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      // 저장소를 쓸 수 없어도 안내는 보여 준다
    }
    // 카카오톡 같은 앱 속 브라우저에는 '홈 화면에 추가' 메뉴가 없어 Safari 에서만 안내한다
    const ua = navigator.userAgent;
    if (/iPhone|iPod/.test(ua) && /Safari\//.test(ua) && !/CriOS|FxiOS|KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//.test(ua)) setIos(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function close() {
    setPrompt(null);
    setIos(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // 저장하지 못하면 다음에 다시 보일 뿐이다
    }
  }

  if (!prompt && !ios) return null;
  return (
    <section aria-label="앱으로 추가" className="flex items-center gap-3 rounded-2xl bg-white p-3 pr-1 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
      <Image src="/icons/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">홈 화면에 추가하기</p>
        <p className="text-xs text-ink/60">{ios ? "공유 버튼 → ‘홈 화면에 추가’를 눌러요" : "앱처럼 한 번에 열 수 있어요"}</p>
      </div>
      {prompt && (
        <button
          type="button"
          onClick={async () => {
            await prompt.prompt();
            setPrompt(null);
          }}
          className="app-press min-h-[44px] rounded-full bg-brand px-4 text-sm font-bold text-white"
        >
          추가
        </button>
      )}
      <button type="button" onClick={close} aria-label="안내 닫기" className="app-press flex h-11 w-11 items-center justify-center text-ink/50">
        <AppIcon name="close" className="h-5 w-5" />
      </button>
    </section>
  );
}
