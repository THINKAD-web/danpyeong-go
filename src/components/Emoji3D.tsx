import Image from "next/image";
import { emoji3dSrc } from "@/lib/emoji3d";

/** 3D 그림 아이콘. 꾸밈이면 alt 를 비워 둔다. 크기는 className(예: h-16 w-16)으로 */
export function Emoji3D({ e, className = "h-6 w-6", alt = "", eager }: { e: string; className?: string; alt?: string; eager?: boolean }) {
  return (
    <Image
      src={emoji3dSrc(e)}
      alt={alt}
      width={256}
      height={256}
      unoptimized // 이미 작은 webp(평균 4KB)
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={`inline-block shrink-0 select-none object-contain ${className}`}
    />
  );
}
