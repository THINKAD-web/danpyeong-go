/**
 * 손으로 작성한 데모 샘플 문항(prisma/demo-samples/{과목}-{학년}.json)을 DemoSampleQuestion 에 올린다.
 * API 비용 없음. 파일 형식: { "학기-순서": [{ s: 지시문, a: 정답, d: [오답 3개], e: 해설 }, ...] }
 *
 * 실행:
 *   npx tsx scripts/import-demo-samples.ts --dry-run            # DB 없이 형식·내용 검사만
 *   npx tsx scripts/import-demo-samples.ts --subject=국어        # 해당 과목 단원의 기존 샘플을 교체
 *
 * 사전 조건: 단원이 DB에 있어야 한다 (npx tsx prisma/seed.ts --only=국어,영어).
 * ⚠️ .env.local 의 DATABASE_URL 이 운영 DB를 가리키면 운영 데이터가 바뀐다.
 */
import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import { PrismaClient } from "@prisma/client";
import { assembleMCQ, validateQuestion } from "../src/lib/ai-shared";
import { CURRICULUM, isSubjectName, type SubjectName } from "../src/lib/curriculum";

type RawSample = { s: string; a: string; d: string[]; e: string };
type Prepared = {
  subject: SubjectName;
  grade: number;
  term: number;
  order: number;
  unitName: string;
  questions: ReturnType<typeof assembleMCQ>[];
};

const DIR = join(__dirname, "..", "prisma", "demo-samples");

function load(subjectFilter?: SubjectName): Prepared[] {
  const out: Prepared[] = [];
  const errors: string[] = [];
  for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()) {
    const m = file.normalize("NFC").match(/^(.+)-(\d)\.json$/);
    if (!m || !isSubjectName(m[1])) {
      errors.push(`${file}: 파일 이름은 {과목}-{학년}.json 이어야 합니다`);
      continue;
    }
    const subject = m[1];
    const grade = Number(m[2]);
    if (subjectFilter && subject !== subjectFilter) continue;
    const units = CURRICULUM[subject][grade];
    if (!units) {
      errors.push(`${file}: ${subject} ${grade}학년은 교육과정에 없습니다`);
      continue;
    }
    const data = JSON.parse(readFileSync(join(DIR, file), "utf8")) as Record<string, RawSample[]>;
    for (const u of units) {
      if (!data[`${u.term}-${u.order}`]) errors.push(`${file}: ${u.term}-${u.order} 「${u.name}」 샘플 없음`);
    }
    for (const [key, samples] of Object.entries(data)) {
      const [term, order] = key.split("-").map(Number);
      const unit = units.find((u) => u.term === term && u.order === order);
      if (!unit) {
        errors.push(`${file}: ${key} 에 해당하는 단원이 없습니다`);
        continue;
      }
      const questions = samples.map((q, i) => {
        const where = `${file} ${key} #${i + 1}`;
        if (!q.s?.trim() || !q.a?.trim() || !q.e?.trim()) errors.push(`${where}: 빈 지시문·정답·해설`);
        if (!Array.isArray(q.d) || q.d.length !== 3) errors.push(`${where}: 오답은 3개여야 합니다`);
        if (q.d?.some((x) => /^(정답 없음|알 수 없(다|음))$/.test(x.trim()))) {
          errors.push(`${where}: '정답 없음/알 수 없음' 같은 보기는 쓰지 않습니다`);
        }
        const assembled = assembleMCQ({
          type: "MULTIPLE_CHOICE",
          difficulty: "MEDIUM",
          stem: q.s,
          correctValue: q.a,
          distractors: q.d ?? [],
          explanation: q.e,
        });
        const invalid = validateQuestion(assembled);
        if (invalid) errors.push(`${where}: ${invalid}`);
        return assembled;
      });
      if (questions.length < 3) errors.push(`${file} ${key}: 단원당 3문항 이상 필요`);
      out.push({ subject, grade, term, order, unitName: unit.name, questions });
    }
  }
  if (errors.length > 0) {
    throw new Error(`샘플 검사 실패 ${errors.length}건:\n- ${errors.join("\n- ")}`);
  }
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const dryRun = argv.includes("--dry-run");
  const subjectArg = argv.find((a) => a.startsWith("--subject="))?.slice("--subject=".length);
  if (subjectArg !== undefined && !isSubjectName(subjectArg)) throw new Error(`알 수 없는 과목: ${subjectArg}`);
  if (!dryRun && !subjectArg) throw new Error("--subject=국어 처럼 과목을 지정하세요 (또는 --dry-run)");

  const prepared = load(subjectArg);
  const total = prepared.reduce((s, p) => s + p.questions.length, 0);
  console.log(`[import-demo-samples] 검사 통과: 단원 ${prepared.length}개, 문항 ${total}개, dryRun=${dryRun}`);
  if (dryRun) return;

  const prisma = new PrismaClient();
  try {
    // 단원이 전부 있는지 먼저 확인 — 일부만 올라가는 일을 막는다
    const unitIds = new Map<Prepared, string>();
    const missing: string[] = [];
    for (const p of prepared) {
      const unit = await prisma.unit.findFirst({
        where: { term: p.term, order: p.order, subject: { name: p.subject, grade: p.grade } },
        select: { id: true },
      });
      if (unit) unitIds.set(p, unit.id);
      else missing.push(`${p.subject} ${p.grade}-${p.term}-${p.order} ${p.unitName}`);
    }
    if (missing.length > 0) {
      throw new Error(`DB에 없는 단원 ${missing.length}개 — 시드를 먼저 실행하세요:\n- ${missing.join("\n- ")}`);
    }

    let saved = 0;
    for (const p of prepared) {
      const unitId = unitIds.get(p)!;
      await prisma.$transaction([
        prisma.demoSampleQuestion.deleteMany({ where: { unitId } }),
        prisma.demoSampleQuestion.createMany({
          data: p.questions.map((q) => ({
            unitId,
            type: q.type,
            difficulty: q.difficulty,
            stem: q.stem,
            choicesJson: q.choices,
            answerKeywords: [],
            explanation: q.explanation,
          })),
        }),
      ]);
      saved += p.questions.length;
    }
    console.log(`[import-demo-samples] 완료: 단원 ${prepared.length}개, 문항 ${saved}개 저장`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
