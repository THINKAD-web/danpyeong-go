import ConsentGate from "./ConsentGate";

// 교사 화면 공통 — 약관·개인정보 동의가 없거나 예전 버전이면 동의 창을 먼저 띄운다
export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ConsentGate />
    </>
  );
}
