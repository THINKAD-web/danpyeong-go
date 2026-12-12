// prisma/seed.ts
// 수학(3~4학년)·국어·영어(3~6학년) 단원 시드 (2022 개정 교육과정) — 단원 원본은 src/lib/curriculum.ts
// constraints: AI 문항 생성 정확도 유지용 단원별 제약

import { PrismaClient } from "@prisma/client";
import { CURRICULUM, SUBJECT_NAMES } from "../src/lib/curriculum";

const prisma = new PrismaClient();

async function main() {
  // 과목·학년별 단원 upsert (name·constraints 갱신 — 기존 단원·문항 FK 보존)
  // 매칭 키는 (과목, 학년, 학기, 순서). 이미 있는 단원의 순서를 바꾸면 다른 단원에 덮어쓰므로 주의.
  // --only=국어,영어 : 지정한 과목만 시드 (운영 DB에서 수학 단원의 관리자 편집 제약을 덮어쓰지 않으려면 사용)
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const only = onlyArg ? onlyArg.slice("--only=".length).split(",").map((x) => x.trim()) : null;
  const targets = SUBJECT_NAMES.filter((n) => !only || only.includes(n));
  if (only && targets.length !== only.length) {
    throw new Error(`알 수 없는 과목: ${only.filter((n) => !targets.includes(n as never)).join(", ")}`);
  }

  // 데모 교사 — 로컬 개발용. --only 로 일부 과목만 시드할 때(운영 DB 보강용)는 만들지 않는다
  if (!only) {
    await prisma.user.upsert({
      where: { clerkId: "teacher_demo" },
      update: {},
      create: {
        clerkId: "teacher_demo",
        email: "demo.teacher@danpyeong.go",
        name: "김선생",
        role: "TEACHER",
      },
    });
  }

  const summary: string[] = [];
  for (const subjectName of targets) {
    for (const [gradeKey, units] of Object.entries(CURRICULUM[subjectName])) {
      const grade = Number(gradeKey);
      const subject = await prisma.subject.upsert({
        where: { name_grade: { name: subjectName, grade } },
        update: {},
        create: { name: subjectName, grade },
      });
      for (const u of units) {
        await prisma.unit.upsert({
          where: { subjectId_term_order: { subjectId: subject.id, term: u.term, order: u.order } },
          update: { name: u.name, constraints: u.constraints },
          create: { subjectId: subject.id, ...u },
        });
      }
      summary.push(`${subjectName} ${grade}학년 ${units.length}개`);
    }
  }

  console.log(`Seeded: ${summary.join(", ")}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
