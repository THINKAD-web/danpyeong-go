/** 공부 관상 검증: npm run verify:face — 사진이 밖으로 나가지 않는 부품인지, 풀이 글이 규칙을 지키는지 */
import { existsSync, readFileSync } from "fs";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { FACE_FILES } from "../src/lib/face/detect";
import { FEATURES, measureFace, readFace, type Feature, type Point } from "../src/lib/face/measure";
import { READINGS } from "../src/lib/face/readings";

let failed = 0;
function check(name: string, ok: boolean, info: unknown = "") {
  if (!ok) failed++;
  console[ok ? "log" : "error"](`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : info);
}
const lib = "node_modules/@mediapipe/tasks-vision";
for (const f of [`${lib}/vision_bundle.mjs`, `${lib}/wasm/vision_wasm_internal.js`, `public${FACE_FILES}/vision_wasm_internal.js`]) {
  const urls = readFileSync(f, "utf8").match(/https?:\/\/[\w./-]+/g) ?? [];
  check(`외부 주소 없음: ${f}`, urls.length === 0, urls);
}
for (const ext of ["js", "wasm"]) check(`설치한 부품과 같은 파일 (${ext})`, readFileSync(`${lib}/wasm/vision_wasm_internal.${ext}`).equals(readFileSync(`public${FACE_FILES}/vision_wasm_internal.${ext}`)));
check("모델 파일", existsSync(`public${FACE_FILES}/face_landmarker.task`));

const all = FEATURES.flatMap((f) => ([0, 1, 2] as const).map((l) => READINGS[f][l]));
check("풀이 15개, 제목 중복 없음", new Set(all.map((r) => r.title)).size === 15);
check("그림 파일", all.every((r) => existsSync(`public${emoji3dSrc(r.emoji)}`)), all.filter((r) => !existsSync(`public${emoji3dSrc(r.emoji)}`)).map((r) => r.emoji));
const banned = /얼굴이|눈이|코가|입이|눈썹이|둥근|넓은 얼굴|길쭉|예쁘|예쁜|잘생|못생|뚱뚱|날씬|성적이|건강|수명|남자|여자|부자/;
check("생김새·성별·예언을 말하지 않음", all.every((r) => !banned.test(r.title + r.text + r.tip)), all.filter((r) => banned.test(r.title + r.text + r.tip)));

const mid: Record<Feature, number> = { shape: 0.868, eyes: 1.398, brow: 0.134, nose: 0.307, mouth: 0.32 };
check("표준 얼굴은 모두 가운데", Object.values(readFace(mid).levels).every((l) => l === 1));
const r = readFace({ ...mid, mouth: 0.45 });
check("가장 두드러진 곳이 대표", r.main === "mouth" && r.levels.mouth === 2, r);
const flat: Point[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
check("점이 모자라거나 겹치면 결과 없음", measureFace(flat.slice(0, 10), 100, 100) === null && measureFace(flat, 100, 100) === null);
if (failed) process.exit(1);
