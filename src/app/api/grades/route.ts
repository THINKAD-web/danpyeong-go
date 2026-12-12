import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSubjectName } from "@/lib/curriculum";

// GET /api/grades?subject=국어 — 과목별 사용 가능한 학년 목록 (subject 기본값 수학)
export async function GET(req: NextRequest) {
  const subject = new URL(req.url).searchParams.get("subject") ?? "수학";
  if (!isSubjectName(subject)) {
    return NextResponse.json({ error: "지원하지 않는 과목입니다." }, { status: 400 });
  }
  try {
    const subjects = await prisma.subject.findMany({
      where: { name: subject },
      orderBy: { grade: "asc" },
      select: { grade: true },
    });
    return NextResponse.json({ grades: subjects.map((s) => s.grade) });
  } catch (err) {
    console.error("[/api/grades]", err);
    return NextResponse.json({ grades: [3] });
  }
}
