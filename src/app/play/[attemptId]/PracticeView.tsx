"use client";

import { useState } from "react";

type Choice = { id: string; order: number; text: string };
export type PracticeQuestion = {
  id: string; // testQuestionId
  number: number; // 원래 시험에서의 문항 번호
  question: {
    type: "MULTIPLE_CHOICE" | "SHORT_ANSWER";
    stem: string;
    choices: Choice[];
  };
};

/**
 * 오답 다시 풀기 — 틀린 문항만 모아 다시 풀고 채점받는다.
 * 서버는 채점만 하고 저장하지 않는다(교사 통계 영향 없음). 정답은 알려주지 않고 맞았는지만 보여준다.
 */
export default function PracticeView({
  attemptId,
  questions,
  onExit,
}: {
  attemptId: string;
  questions: PracticeQuestion[];
  onExit: () => void;
}) {
  const [remaining, setRemaining] = useState(questions);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Record<string, boolean> | null>(null);
  const [round, setRound] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function grade() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/play/${attemptId}/practice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: remaining.map((q) =>
            q.question.type === "MULTIPLE_CHOICE"
              ? { testQuestionId: q.id, selectedChoiceId: answers[q.id] }
              : { testQuestionId: q.id, textAnswer: answers[q.id] }
          ),
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "채점 오류");
      const map: Record<string, boolean> = {};
      for (const r of d.results as { testQuestionId: string; isCorrect: boolean }[]) {
        map[r.testQuestionId] = r.isCorrect;
      }
      setGraded(map);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "채점 중 오류가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  }

  function retryWrongOnly() {
    if (!graded) return;
    setRemaining((qs) => qs.filter((q) => !graded[q.id]));
    setAnswers({});
    setGraded(null);
    setRound((r) => r + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const wrongLeft = graded ? remaining.filter((q) => !graded[q.id]).length : remaining.length;
  const allCorrect = graded !== null && wrongLeft === 0;

  return (
    <main className="mx-auto max-w-xl px-4 py-8 safe-bottom">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">오답 다시 풀기</h1>
        <button onClick={onExit} className="text-sm font-bold text-ink/50">
          ← 결과로
        </button>
      </div>
      <p className="mt-1 text-sm text-ink/60">
        {round}회차 · {remaining.length}문항 — 다시 풀어도 점수는 바뀌지 않아요.
      </p>

      {allCorrect && (
        <div className="card mt-5 bg-mint/30 p-5 text-center">
          <p className="font-display text-3xl font-bold">🎉 모두 맞혔어요!</p>
          <p className="mt-1 text-sm text-ink/60">틀렸던 문제를 전부 해결했어요.</p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {remaining.map((q) => {
          const g = graded?.[q.id];
          return (
            <div
              key={q.id}
              className={`card p-5 ${g === true ? "border-green-500" : g === false ? "border-coral" : ""}`}
              style={g !== undefined ? { borderLeftWidth: 4 } : undefined}
            >
              <p className="whitespace-pre-line font-bold leading-relaxed">
                <span className="mr-1 font-display text-xl text-brand">{q.number}.</span>
                {q.question.stem}
              </p>

              {q.question.type === "MULTIPLE_CHOICE" ? (
                <ul className="mt-4 space-y-2">
                  {q.question.choices.map((c) => {
                    const selected = answers[q.id] === c.id;
                    return (
                      <li key={c.id}>
                        <button
                          disabled={graded !== null}
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: c.id }))}
                          className={`w-full min-h-[48px] rounded-xl border-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                            selected ? "border-brand bg-brand/10 text-brand" : "border-ink/20 bg-white"
                          }`}
                        >
                          <span className={`mr-2 ${selected ? "text-brand" : "text-ink/40"}`}>
                            {["①", "②", "③", "④"][c.order - 1]}
                          </span>
                          {c.text}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <input
                  type="text"
                  disabled={graded !== null}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  placeholder="답을 입력하세요"
                  className="mt-4 w-full min-h-[48px] rounded-xl border-2 border-ink px-4 py-2.5 text-lg font-bold focus:border-brand focus:outline-none"
                />
              )}

              {g !== undefined && (
                <p className={`mt-3 text-sm font-bold ${g ? "text-green-700" : "text-coral"}`}>
                  {g ? "✓ 맞았어요" : "✗ 아직 틀렸어요"}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {error && <p className="mt-3 text-sm font-bold text-coral">{error}</p>}

      <div className="mt-6 flex flex-col gap-3 pb-4">
        {graded === null ? (
          <button
            onClick={grade}
            disabled={busy}
            className="card min-h-[52px] bg-coral font-bold text-white disabled:opacity-50"
          >
            {busy ? "채점 중…" : "채점하기"}
          </button>
        ) : allCorrect ? (
          <button onClick={onExit} className="card min-h-[52px] bg-brand font-bold text-white">
            결과로 돌아가기
          </button>
        ) : (
          <button onClick={retryWrongOnly} className="card min-h-[52px] bg-brand font-bold text-white">
            틀린 {wrongLeft}문항만 다시 풀기
          </button>
        )}
      </div>
    </main>
  );
}
