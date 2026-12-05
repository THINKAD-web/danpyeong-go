import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/play/[attemptId]
// 응시 중: Attempt + 테스트 문항 반환 (정답 정보는 노출하지 않음)
// 제출 완료: 같은 데이터 + 채점 결과(result). 이 주소가 곧 "결과 링크"가 된다.
//   attemptId 는 cuid(추측 불가)이므로 링크를 가진 사람만 결과를 볼 수 있다.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { attemptId } = await params;

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      select: {
        id: true,
        studentName: true,
        status: true,
        score: true,
        maxScore: true,
        answers: { select: { testQuestionId: true, isCorrect: true, earnedPoints: true } },
        test: {
          select: {
            title: true,
            status: true,
            timeLimitMin: true,
            shuffle: true,
            questions: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                order: true,
                points: true,
                question: {
                  select: {
                    id: true,
                    type: true,
                    stem: true,
                    choices: {
                      orderBy: { order: "asc" },
                      select: { id: true, order: true, text: true },
                      // isCorrect is intentionally excluded
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "응시 정보를 찾을 수 없습니다." }, { status: 404 });
    }

    const { answers, score, maxScore, test, ...rest } = attempt;
    const isSubmitted = attempt.status === "SUBMITTED";

    // 결과 화면에서 문항 순서가 매번 바뀌면 헷갈리므로 제출 후에는 섞지 않는다
    const testOut = {
      title: test.title,
      timeLimitMin: test.timeLimitMin,
      shuffle: isSubmitted ? false : test.shuffle,
      questions: test.questions,
    };

    if (!isSubmitted) {
      return NextResponse.json({ attempt: { ...rest, test: testOut } });
    }

    // 답을 하지 않은 문항은 Answer 행이 없을 수 있다 → 오답 처리
    const byTq = new Map(answers.map((a) => [a.testQuestionId, a]));
    const result = {
      score: score ?? 0,
      maxScore: maxScore ?? test.questions.reduce((s, tq) => s + tq.points, 0),
      results: test.questions.map((tq) => ({
        testQuestionId: tq.id,
        isCorrect: byTq.get(tq.id)?.isCorrect ?? false,
        earnedPoints: byTq.get(tq.id)?.earnedPoints ?? 0,
      })),
      // 마감된 평가만 오답 다시 풀기 허용 (진행 중 정답 유출 방지)
      practiceOpen: test.status === "CLOSED",
    };

    return NextResponse.json({ attempt: { ...rest, test: testOut }, result });
  } catch (err) {
    console.error("[GET /api/play/[attemptId]]", err);
    return NextResponse.json({ error: "오류가 발생했습니다." }, { status: 500 });
  }
}
