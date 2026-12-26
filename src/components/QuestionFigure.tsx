import type { ReactNode } from "react";
import { withFigure, type Figure } from "@/lib/question-figure";

const COLOR = { ink: "#1a1a2e", brand: "#3d5af1", sun: "#fcd667", soft: "#e9edff", grid: "#cfcfda", white: "#ffffff" };
const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** 문제 그림. 필요한 숫자는 문제 글에도 모두 있으므로 읽어 주는 이름은 짧게 둔다. */
export function QuestionFigure({ figure, small, plain }: { figure: Figure | null; small?: boolean; plain?: boolean }) {
  if (!figure) return null;
  if (figure.kind === "table")
    return (
      <table className={`mt-4 w-full max-w-md table-fixed border-collapse bg-white text-center ${small ? "text-sm" : "text-base"}`}>
        <caption className="sr-only">{figure.name}</caption>
        <tbody>
          {figure.rows.map((row, r) => (
            <tr key={r}>
              {row.map((v, i) => (i === 0 || (r === 0 && row[0] !== "□") ? <th key={i} scope={i ? "col" : "row"} className="break-keep border border-ink/40 bg-brand/10 px-0.5 py-2.5 font-bold">{v}</th> : <td key={i} className="border border-ink/40 px-0.5 py-2.5 font-bold">{v}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <div className={plain ? "mt-2 max-w-[230px]" : `mt-4 rounded-2xl border border-ink/10 bg-white p-3 ${small ? "max-w-[260px]" : ""}`}>
      <svg viewBox={`0 0 ${figure.w} ${figure.h}`} role="img" aria-label={`그림: ${figure.name}`} className="mx-auto block w-full max-w-[380px]">
        {figure.shapes.map((s, i) => {
          if (s.t === "text")
            return <text key={i} x={s.at[0]} y={s.at[1]} fontSize={s.size} fontWeight={700} fill={COLOR[s.tone ?? "ink"]} textAnchor="middle" dominantBaseline="central">{s.s}</text>;
          if (s.t === "circle") return <circle key={i} cx={s.c[0]} cy={s.c[1]} r={s.r} fill={s.fill ? COLOR[s.fill] : "none"} stroke={COLOR[s.tone ?? "ink"]} strokeWidth={s.w ?? 2} />;
          if (s.t === "poly") return <polygon key={i} points={pts(s.p)} fill={s.fill ? COLOR[s.fill] : "none"} stroke={COLOR[s.tone ?? "ink"]} strokeWidth={2} strokeLinejoin="round" />;
          return <polyline key={i} points={pts(s.p)} fill="none" stroke={COLOR[s.tone ?? "ink"]} strokeWidth={s.w ?? 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.dash ? "6 5" : undefined} />;
        })}
      </svg>
    </div>
  );
}

/** 문제 글과 그림. children 은 글 앞에 붙는 번호, plain 은 종이에 인쇄할 때 테두리와 여백을 뺀 그림 */
export function FigureStem({ id, stem, className, small, plain, as: Tag = "p", children }: { id: string; stem: string; className: string; small?: boolean; plain?: boolean; as?: "p" | "h1"; children?: ReactNode }) {
  const q = withFigure(id, stem);
  return (
    <>
      <Tag className={className}>{children}{q.stem}</Tag>
      <QuestionFigure figure={q.figure} small={small} plain={plain} />
    </>
  );
}
