import logo from "../../scripts/design/brand-logo-paths.json";

/**
 * 단평GO 로고. GO 의 O 는 선생님이 쳐 주는 빨간 동그라미이고, 그 안의 체크가 밖으로 뻗어 나간다.
 * 크기는 className 의 높이(h-7 등)로 정한다. 아이콘·공유 그림도 같은 경로 파일로 만든다(scripts/gen-icons.mjs).
 */
const COLOR: Record<string, string> = { INK: "#22227a", GG: "#3d5af1", RED: "#ff4d4f", CHK: "#3d5af1" };

export function BrandLogo({ className = "h-7" }: { className?: string }) {
  return (
    <svg viewBox={logo.viewBox} role="img" aria-label="단평GO" className={`block w-auto shrink-0 ${className}`}>
      {logo.paths.map((p, i) => (
        <path key={i} d={p.d} transform={p.t || undefined} fill={COLOR[p.c]} stroke={COLOR[p.c]} strokeWidth={p.w} strokeLinejoin="round" fillRule="evenodd" />
      ))}
    </svg>
  );
}
