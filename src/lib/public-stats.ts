import { prisma } from "./prisma";

// 랜딩 "사회적 증거" 숫자 — 개인 식별 불가능한 전체 합계만 노출
export type PublicStats = {
  teachers: number; // 평가를 한 번이라도 배포한 교사 수
  submissions: number; // 제출 완료된 학생 응시 수
  tests: number; // 생성된 평가 수
};

/**
 * 숫자가 이 기준보다 작으면 공개하지 않는다. "선생님 2명"처럼 작은 숫자는 사회적 증거가 아니라
 * 역효과라서, 기준을 넘기 전까지 랜딩은 '오픈 베타' 배지를 중심으로 보여준다 (확장기획서 Phase 1).
 */
export const PUBLIC_STATS_MIN_TEACHERS = 30;

/** DB 장애 시 또는 공개 기준 미달 시 null — 랜딩은 숫자 없이도 렌더링되어야 한다 */
export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const [teachers, submissions, tests] = await Promise.all([
      prisma.user.count({ where: { tests: { some: { publishedAt: { not: null } } } } }),
      prisma.attempt.count({ where: { status: "SUBMITTED" } }),
      prisma.test.count(),
    ]);
    if (teachers < PUBLIC_STATS_MIN_TEACHERS) return null;
    return { teachers, submissions, tests };
  } catch (err) {
    console.error("[public-stats]", err);
    return null;
  }
}
