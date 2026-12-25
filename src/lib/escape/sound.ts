// 방탈출 효과음 — 소리 파일 없이 브라우저가 직접 만든다 (내려받는 용량·저작권 없음). 배경 음악은 없다.
export type SoundName = "key" | "right" | "wrong" | "door" | "clue" | "win";

/** [시작(초), 길이(초), 음높이(Hz), 끝 음높이(Hz)?] */
type Note = [at: number, len: number, hz: number, to?: number];
const SOUNDS: Record<SoundName, { wave: OscillatorType; gain: number; notes: Note[] }> = {
  key: { wave: "sine", gain: 0.12, notes: [[0, 0.07, 740]] },
  right: { wave: "triangle", gain: 0.24, notes: [[0, 0.14, 659], [0.1, 0.26, 988]] },
  // 놀라거나 기죽지 않게 낮고 짧은 "뽀잉"
  wrong: { wave: "sine", gain: 0.2, notes: [[0, 0.13, 330, 260], [0.14, 0.2, 262, 196]] },
  door: { wave: "triangle", gain: 0.16, notes: [[0, 0.09, 180], [0.1, 0.32, 200, 420]] },
  clue: { wave: "triangle", gain: 0.22, notes: [[0, 0.12, 523], [0.1, 0.12, 659], [0.2, 0.12, 784], [0.3, 0.42, 1047]] },
  win: {
    wave: "triangle",
    gain: 0.18,
    notes: [[0, 0.16, 523], [0.15, 0.16, 659], [0.3, 0.16, 784], [0.45, 0.3, 1047], [0.75, 0.16, 784], [0.9, 0.8, 1047], [0.9, 0.8, 1319], [0.9, 0.8, 1568]],
  },
};

export function schedule(ctx: BaseAudioContext, name: SoundName, start: number): void {
  const { wave, gain, notes } = SOUNDS[name];
  for (const [at, len, hz, to] of notes) {
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    const t = start + at;
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
    // 시작과 끝을 부드럽게 해 "틱" 잡음을 막는다
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }
}

const PREF = "dpg-escape-sound-v1";
let ctx: AudioContext | null = null;
let on: boolean | null = null;

export function soundOn(): boolean {
  if (on === null) {
    try {
      on = window.localStorage.getItem(PREF) !== "0";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(next: boolean): void {
  on = next;
  try {
    window.localStorage.setItem(PREF, next ? "1" : "0");
  } catch {
    // 저장하지 못하면 이번에만 적용된다
  }
  if (next) playSound("right");
  else void ctx?.suspend().catch(() => {}); // 울리던 소리도 바로 멈춘다
}

/** 버튼을 누른 순간에 부른다 — 브라우저는 사용자가 누르기 전의 소리를 막는다 */
export function playSound(name: SoundName): void {
  if (!soundOn()) return;
  try {
    ctx ??= new AudioContext();
    const c = ctx;
    if (c.state === "running") return schedule(c, name, c.currentTime + 0.01);
    void c.resume().then(() => soundOn() && schedule(c, name, c.currentTime + 0.01)).catch(() => {});
  } catch {
    // 소리를 못 내는 기기에서도 게임은 그대로 진행한다
  }
}
