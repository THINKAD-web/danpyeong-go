import type { Metadata, Viewport } from "next";
import { Gaegu, Noto_Sans_KR } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";
import { PwaRegister } from "@/components/PwaRegister";
import { MobileAppBar, MobileTabBar } from "@/components/MobileShell";
import { QuickSidebar } from "@/components/QuickSidebar";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const gaegu = Gaegu({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const notoSansKR = Noto_Sans_KR({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "단평GO — 초등 단원평가, AI로 5분 컷!",
  description:
    "초등 교사가 2022 개정 교육과정에 맞춰 수학·국어·영어 단원평가를 AI로 빠르게 만들고 배포·채점·분석하는 경량 SaaS",
  // 네이버 서치어드바이저·SaaSKR 소유확인 (naver html 파일과 이중)
  verification: {
    other: {
      "naver-site-verification": "1e4677d40fa6526ca38a34ff43eb5f660ae89632",
      "saaskr-verification": "saaskr-verify-dde59904ac828db9f3d9d1b7",
    },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "단평GO",
  },
  // favicon.ico 가 없어 브라우저가 /favicon.ico 404 를 내던 문제 → 앱 아이콘을 favicon 으로 지정
  icons: {
    icon: [{ url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

// <head> 에 직접 넣던 viewport meta 는 Next 기본 viewport 와 겹쳐 두 번 출력됐다 → viewport export 로 일원화
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // 상태 표시줄이 상단 앱 바와 이어져 보이도록 앱 바탕색(tailwind app)으로 맞춘다
  themeColor: "#f6f5ef",
};

// Clerk 한국어 + 빠진 문구·앱 이름(Clerk 설정의 영문 이름 대신 단평GO)
const clerkKo = {
  ...koKR,
  formFieldInputPlaceholder__password: "비밀번호를 입력하세요",
  formFieldInputPlaceholder__signUpPassword: "비밀번호를 만들어 주세요",
  socialButtonsBlockButton: "{{provider|titleize}}로 계속하기",
  socialButtonsBlockButtonManyInView: "{{provider|titleize}}로 계속하기",
  unstable__errors: { ...koKR.unstable__errors, oauth_access_denied: "로그인을 취소했어요. 다시 하려면 아래에서 골라 주세요." },
  signIn: { ...koKR.signIn, start: { ...koKR.signIn?.start, title: "단평GO 교사 로그인" } },
  signUp: {
    ...koKR.signUp,
    start: { ...koKR.signUp?.start, title: "단평GO 계정 만들기" },
    // 카카오처럼 이메일을 넘겨주지 않는 간편 로그인으로 가입할 때 나온다
    continue: { ...koKR.signUp?.continue, title: "이메일을 알려 주세요", subtitle: "가입을 마치려면 이메일 주소가 필요해요" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${gaegu.variable} ${notoSansKR.variable}`}>
      <body>
        <ClerkProvider
          localization={clerkKo}
          // 로그인·가입을 우리 화면(/sign-in, /sign-up)에서 — 가입 화면에서 약관 동의를 받는다
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          signInFallbackRedirectUrl="/teacher"
          signUpFallbackRedirectUrl="/teacher"
          appearance={{
            variables: { colorPrimary: "#3d5af1", borderRadius: "0.75rem" },
            // 간편 로그인이 셋 이상이어도 아이콘만 남기지 않고 "네이버로 계속하기"처럼 이름까지 보인다
            options: { socialButtonsVariant: "blockButton" },
          }}
        >
          {/* children 을 다른 요소로 감싸지 않는다 — 느린 기기에서 본문이 늦게 오면 hydration 이 어긋난다.
              퀵메뉴 자리는 globals.css 의 body 여백으로 비운다. */}
          <QuickSidebar />
          <MobileAppBar />
          {children}
          <MobileTabBar />
        </ClerkProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
