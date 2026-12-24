/**
 * 응시 중 고른 답을 이 기기에 임시로 남긴다 — 새로고침하거나 브라우저가 화면을 다시 열어도 이어서 풀 수 있게.
 * 이름은 저장하지 않고, 제출하면 바로 지우며, 제출하지 않은 것도 하루가 지나면 지운다 (여럿이 쓰는 태블릿 대비).
 */
export type ExamDraft = {
  savedAt: number;
  answers: Record<string, string>;
  current: number;
  order: string[]; // 섞인 문항 순서
  endsAt: number | null; // 제한 시간이 끝나는 시각
};

const PREFIX = "dpg-exam-draft-v1:";
const MAX_AGE = 24 * 60 * 60 * 1000;

/** 저장된 값을 현재 평가에 맞게 정리한다. 망가졌거나 오래됐거나 문항 구성이 다르면 null */
export function parseDraft(raw: string | null, questionIds: string[], now: number): ExamDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<ExamDraft> | null;
    if (!d || typeof d.savedAt !== "number" || now - d.savedAt > MAX_AGE) return null;
    if (!Array.isArray(d.order) || !d.answers || typeof d.answers !== "object") return null;
    const ids = new Set(questionIds);
    if (d.order.length !== ids.size || new Set(d.order).size !== ids.size || !d.order.every((id) => ids.has(id))) return null;
    const answers = Object.fromEntries(
      Object.entries(d.answers).filter(([id, v]) => ids.has(id) && typeof v === "string")
    );
    const current = Number.isInteger(d.current) ? Math.min(Math.max(d.current as number, 0), ids.size - 1) : 0;
    return { savedAt: d.savedAt, answers, current, order: d.order, endsAt: typeof d.endsAt === "number" ? d.endsAt : null };
  } catch {
    return null;
  }
}

// 저장소를 막아 둔 브라우저에서도 응시는 그대로 되어야 하므로 실패는 조용히 넘긴다
export function readDraft(attemptId: string, questionIds: string[]): ExamDraft | null {
  try {
    return parseDraft(localStorage.getItem(PREFIX + attemptId), questionIds, Date.now());
  } catch {
    return null;
  }
}

export function writeDraft(attemptId: string, draft: Omit<ExamDraft, "savedAt">): void {
  try {
    localStorage.setItem(PREFIX + attemptId, JSON.stringify({ ...draft, savedAt: Date.now() }));
  } catch {}
}

export function clearDraft(attemptId: string): void {
  try {
    localStorage.removeItem(PREFIX + attemptId);
  } catch {}
}

/** 하루가 지난 다른 응시의 임시 답안을 지운다 */
export function purgeOldDrafts(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(PREFIX)) continue;
      let savedAt = 0;
      try {
        savedAt = Number(JSON.parse(localStorage.getItem(key) ?? "{}")?.savedAt) || 0;
      } catch {}
      if (Date.now() - savedAt > MAX_AGE) localStorage.removeItem(key);
    }
  } catch {}
}
