/** 이모지 → 3D 그림 파일. 기기마다 모양이 다른 이모지 대신 쓴다. 출처·라이선스: public/images/emoji3d/LICENSE.txt */
export function emoji3dSrc(emoji: string): string {
  return `/images/emoji3d/${[...emoji].map((c) => c.codePointAt(0)!.toString(16).padStart(4, "0")).join("-")}.webp`;
}
