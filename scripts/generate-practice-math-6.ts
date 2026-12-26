/**
 * 공개 연습용 6학년 수학 문항 생성기 (1·2학기 12단원, 단원당 20문항) — AI·DB 사용 안 함
 * 정답은 코드로 계산하고 오답은 자주 하는 실수로 만든다. 같은 시드라 다시 실행해도 결과가 같다.
 *
 * 실행: npx tsx scripts/generate-practice-math-6.ts   → src/data/practice/수학-6.json
 * 검증: npm run verify:practice-bank && npm run verify:math6  (정답을 다른 방법으로 다시 계산)
 */
import { writeFileSync } from "fs";
import { join } from "path";
import { buildUnit } from "./practice-math-kit";
import { TERM1 } from "./practice-math-6-1";
import { TERM2 } from "./practice-math-6-2";

const data = Object.fromEntries(Object.entries({ ...TERM1, ...TERM2 }).map(([k, def]) => [k, buildUnit(6, k, def)]));
writeFileSync(join(__dirname, "..", "src", "data", "practice", "수학-6.json"), JSON.stringify(data, null, 1) + "\n", "utf8");
console.log(`[generate-practice-math-6] ${Object.entries(data).map(([k, v]) => `${k}: ${v.length}`).join(", ")}`);
