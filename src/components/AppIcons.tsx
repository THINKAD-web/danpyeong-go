// 모바일 앱 화면(하단 탭·상단 바) 전용 선 아이콘 — 이모지는 기기마다 모양이 달라 탭에는 쓰지 않는다
const PATHS = {
  home: "M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4V15H9v5.5H5a1 1 0 0 1-1-1z",
  book: "M12 6.5C10 5 7 4.6 3.5 5v13.5c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5zM12 6.5V20",
  pencil: "M4 20l1-4.5L16.3 4.2a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19zM14.5 6 18 9.5",
  chart: "M5 20v-7M12 20V5M19 20V10",
  person: "M12 11.5a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6zM4.5 20.5c.7-3.8 3.7-6 7.5-6s6.8 2.2 7.5 6",
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6 6 18",
  next: "M9 5l7 7-7 7",
} as const;

export type AppIconName = keyof typeof PATHS;

export function AppIcon({ name, className = "h-6 w-6" }: { name: AppIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
