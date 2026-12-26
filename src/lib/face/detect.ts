import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import type { Point } from "./measure";

// 모두 우리 사이트의 파일이다. 사진은 이 브라우저 안에서만 읽고 어디로도 보내지 않는다.
export const FACE_FILES = "/vendor/face-0.10.21";
let loading: Promise<FaceLandmarker> | null = null;

export function loadFaceReader(): Promise<FaceLandmarker> {
  loading ??= import("@mediapipe/tasks-vision")
    .then(({ FaceLandmarker }) =>
      FaceLandmarker.createFromOptions(
        { wasmLoaderPath: `${FACE_FILES}/vision_wasm_internal.js`, wasmBinaryPath: `${FACE_FILES}/vision_wasm_internal.wasm` },
        { baseOptions: { modelAssetPath: `${FACE_FILES}/face_landmarker.task`, delegate: "CPU" }, runningMode: "IMAGE", numFaces: 2 }
      )
    )
    .catch((e) => {
      loading = null; // 인터넷이 끊겼던 경우 다시 시도할 수 있게
      throw e;
    });
  return loading;
}

export async function findFaces(canvas: HTMLCanvasElement): Promise<Point[][]> {
  return (await loadFaceReader()).detect(canvas).faceLandmarks;
}
