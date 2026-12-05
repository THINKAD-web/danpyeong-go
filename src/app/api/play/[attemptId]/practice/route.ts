import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { gradeAnswer } from "@/lib/grading";

const PracticeSchema = z.object({
  answers: z
    .array(
      z.object({
        testQuestionId: z.string().min(1),
        selectedChoiceId: z.string().optional(),
        textAnswer: z.string().max(200).optional(),
      })
    )
    .max(100),
});

// POST /api/play/[attemptId]/practice
// "오답 다시 풀기" 채점. DB에 아무것도 저장하지 않는다 → 교사 통계·점수에 영향 없음.
// 조건: 이 응시가 제출 완료 + 평가가 마감(CLOSED)됨.
//   진행 중인 평가에서 열어 주면 반복 채점으로 정답을 알아내 친구에게 공유할 수 있으므로 막는다.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { attemptId } = await params;
    const parsed = PracticeSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });
    }

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      select: { status: true, testId: true, test: { select: { status: true } } },
    });
    if (!attempt) {
      return NextResponse.json({ error: "응시 정보를 찾을 수 없습니다." }, { status: 404 });
    }
    if (attempt.status !== "SUBMITTED") {
      return NextResponse.json({ error: "제출을 먼저 완료해 주세요." }, { status: 403 });
    }
    if (attempt.test.status !== "CLOSED") {
      return NextResponse.json(
        { error: "선생님이 평가를 마감하면 다시 풀 수 있어요." },
        { status: 403 }
      );
    }

    const testQuestions = await prisma.testQuestion.findMany({
      where: {
        testId: attempt.testId,
        id: { in: parsed.data.answers.map((a) => a.testQuestionId) },
      },
      select: {
        id: true,
        question: {
          select: {
            type: true,
            answerKeywords: true,
            choices: { select: { id: true, isCorrect: true } },
          },
        },
      },
    });
    const tqMap = new Map(testQuestions.map((tq) => [tq.id, tq]));

    const results = parsed.data.answers
      .filter((a) => tqMap.has(a.testQuestionId))
      .map((a) => ({
        testQuestionId: a.testQuestionId,
        isCorrect: gradeAnswer(tqMap.get(a.testQuestionId)!.question, a),
      }));

    return NextResponse.json({ results });
  } catch (err) {
    console.error("[POST /api/play/[attemptId]/practice]", err);
    return NextResponse.json({ error: "채점 중 오류가 발생했습니다." }, { status: 500 });
  }
}
