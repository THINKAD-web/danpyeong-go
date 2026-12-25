export type EscapeSubject = "수학" | "국어" | "영어";

type RoomBase = { title: string; emoji: string; /** 방 배경에 놓이는 소품 이모지 */ props: string[]; intro: string; done: string };
export type EscapeRoom = RoomBase &
  (
    | { kind: "lock"; subject: EscapeSubject } // 문제를 맞혀 숫자 4개를 모으고 자물쇠를 연다
    | { kind: "word"; subject: EscapeSubject; word: string; riddle: string } // 글자를 모아 낱말을 완성한다
    | { kind: "doors"; subject: EscapeSubject } // 정답이 적힌 문만 열린다
    | { kind: "order"; sets: { prompt: string; items: string[] }[] } // items 는 올바른 순서로 적는다. 한 판에 한 묶음만 나온다
    | { kind: "match"; prompt: string; pairs: [string, string][] }
  );

/** 배경 그림 종류 (src/app/escape/Backdrop.tsx) */
export type EscapeScene = "classroom" | "park" | "museum" | "island" | "space" | "deep" | "detective" | "lab";

/** 마지막 문 비밀번호 규칙 — 학년이 오를수록 한 번 더 생각하게 */
export type FinalRule = "same" | "reverse" | "plus1" | "from10";

export type EscapeGame = {
  id: string;
  grade: 3 | 4 | 5 | 6;
  title: string;
  tagline: string;
  emoji: string;
  scene: EscapeScene;
  /** 화면 색 [위, 아래] — 흰 글씨가 잘 보이는 진한 색 */
  colors: [string, string];
  guide: { emoji: string; name: string };
  intro: string;
  rooms: [EscapeRoom, EscapeRoom, EscapeRoom, EscapeRoom];
  final: { rule: FinalRule; text: string };
  ending: string;
  /** 한국 날짜 YYYY-MM-DD. 이 날 0시(최대 1시간 뒤)에 저절로 열린다. 없으면 이미 공개 */
  openAt?: string;
};

export type EscapeQuestion = { stem: string; answer: string; distractors: string[]; explanation: string };
/** 틀린 문제 — 처음 고른 오답과 정답·해설 */
export type MissedQuestion = { stem: string; picked: string; answer: string; explanation: string };
export type EscapePools = Partial<Record<EscapeSubject, EscapeQuestion[]>>;
