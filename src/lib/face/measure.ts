// 얼굴 점 478개에서 비율 다섯 가지를 잰다. 이름·나이·성별·표정 같은 것은 추정하지 않는다.
export type Point = { x: number; y: number; z: number };
export const FEATURES = ["shape", "eyes", "brow", "nose", "mouth"] as const;
export type Feature = (typeof FEATURES)[number];
/** 0·1·2 — 표준 얼굴 모형보다 비율이 작은 편·비슷한 편·큰 편. 좋고 나쁨이 아니다 */
export type Level = 0 | 1 | 2;
export type FaceResult = { levels: Record<Feature, Level>; main: Feature };

// MediaPipe 표준 얼굴 모형(canonical_face_model.obj)에서 같은 방법으로 잰 값
const BASE: Record<Feature, number> = { shape: 0.868, eyes: 1.398, brow: 0.134, nose: 0.307, mouth: 0.32 };
const SPREAD: Record<Feature, number> = { shape: 0.06, eyes: 0.12, brow: 0.022, nose: 0.025, mouth: 0.035 };

/** 점 좌표(0~1)를 사진 크기로 되돌려 비율을 잰다. 고개를 많이 돌렸으면 null */
export function measureFace(points: Point[], width: number, height: number): Record<Feature, number> | null {
  if (points.length < 468) return null;
  const d = (a: number, b: number) => Math.hypot((points[a].x - points[b].x) * width, (points[a].y - points[b].y) * height, (points[a].z - points[b].z) * width);
  const side = Math.abs(points[1].x - points[234].x) / Math.max(1e-6, Math.abs(points[454].x - points[1].x));
  if (side < 0.5 || side > 2) return null;
  const tall = d(10, 152);
  const wide = d(234, 454);
  if (!tall || !wide) return null;
  return {
    shape: wide / tall,
    eyes: d(133, 362) / ((d(33, 133) + d(263, 362)) / 2),
    brow: (d(105, 159) + d(334, 386)) / 2 / tall,
    nose: d(168, 2) / tall,
    mouth: d(61, 291) / wide,
  };
}

/** 같은 사진이면 늘 같은 결과가 나온다 */
export function readFace(m: Record<Feature, number>): FaceResult {
  const z = (f: Feature) => (m[f] - BASE[f]) / SPREAD[f];
  const levels = Object.fromEntries(FEATURES.map((f) => [f, z(f) < -0.43 ? 0 : z(f) > 0.43 ? 2 : 1])) as Record<Feature, Level>;
  const main = [...FEATURES].sort((a, b) => Math.abs(z(b)) - Math.abs(z(a)))[0];
  return { levels, main };
}
