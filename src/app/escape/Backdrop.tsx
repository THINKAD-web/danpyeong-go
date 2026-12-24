import type { EscapeScene } from "@/lib/escape/types";

const W = "#fff";
const stars = (list: [number, number, number][]) => list.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={W} />);
const SKY: [number, number, number][] = [[30, 30, 2], [78, 58, 1.5], [120, 22, 2.5], [168, 48, 1.5], [214, 18, 2], [262, 40, 2.5], [306, 20, 1.5], [350, 52, 2], [384, 26, 1.5], [52, 92, 1.5], [330, 90, 2], [190, 80, 1.5]];

/** 편마다 다른 배경 그림(벡터). 400×200 기준이고 바닥은 y=160 부터 */
function Art({ scene }: { scene: EscapeScene }) {
  switch (scene) {
    case "classroom":
      return (
        <>
          <rect width="400" height="200" fill="#26348f" />
          <rect x="28" y="22" width="112" height="100" rx="8" fill="#0b1550" stroke="#f0b45a" strokeWidth="7" />
          {stars([[50, 44, 2], [74, 74, 1.6], [58, 100, 1.6], [120, 106, 2], [104, 88, 1.4]])}
          <circle cx="108" cy="54" r="15" fill="#fde68a" />
          <path d="M84 22v100M28 72h112" stroke="#f0b45a" strokeWidth="5" />
          <rect x="196" y="26" width="176" height="92" rx="8" fill="#1f6b55" stroke="#c98a4b" strokeWidth="7" />
          <path d="M216 52h62M216 72h92M216 92h44" stroke={W} strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />
          <circle cx="340" cy="84" r="16" fill="none" stroke={W} strokeOpacity=".4" strokeWidth="4" />
          <rect y="160" width="400" height="40" fill="#8a5a34" />
          <path d="M0 160h400M0 180h400M60 160v20M180 160v20M300 160v20M120 180v20M240 180v20M360 180v20" stroke="#6b4325" strokeWidth="3" />
        </>
      );
    case "park":
      return (
        <>
          <rect width="400" height="200" fill="#d9468f" />
          <circle cx="200" cy="170" r="150" fill="#f472a6" opacity=".55" />
          <g stroke="#fde68a" strokeWidth="4" fill="none">
            <circle cx="318" cy="84" r="58" />
            <path d="M318 26v116M260 84h116M277 43l82 82M359 43l-82 82M318 84l-30 80M318 84l30 80" />
          </g>
          {([[318, 26], [318, 142], [260, 84], [376, 84], [277, 43], [359, 125], [359, 43], [277, 125]] as const).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={["#60a5fa", "#fbbf24", "#34d399", "#f87171"][i % 4]} />)}
          <path d="M20 160V104l62-46 62 46v56z" fill={W} />
          <path d="M20 104l62-46v102H62V74zM82 58l62 46v56h-20V89z" fill="#ef4444" />
          <path d="M82 58V34l24 9-24 9" fill="#fbbf24" />
          <path d="M0 16q50 26 100 0t100 0 100 0 100 0" stroke={W} strokeWidth="2.5" fill="none" />
          {[25, 50, 75, 125, 150, 175, 225, 250, 275, 325, 350, 375].map((x, i) => <circle key={x} cx={x} cy={i % 3 === 1 ? 29 : 25} r="5" fill={["#fde047", "#67e8f9", "#bbf7d0"][i % 3]} />)}
          <rect y="160" width="400" height="40" fill="#7c3aed" />
          <path d="M0 160h400" stroke="#c4b5fd" strokeWidth="4" />
        </>
      );
    case "museum":
      return (
        <>
          <rect width="400" height="200" fill="#c2692a" />
          <path d="M140 160V84a60 60 0 0 1 120 0v76z" fill="#7a3510" />
          <circle cx="200" cy="80" r="33" fill="#fff7e0" stroke="#fbbf24" strokeWidth="7" />
          <path d="M200 80V60M200 80l14 8" stroke="#7a3510" strokeWidth="5" strokeLinecap="round" />
          {[24, 84, 284, 344].map((x) => (
            <g key={x} fill="#ffe3b3">
              <rect x={x} y="34" width="32" height="126" />
              <rect x={x - 7} y="22" width="46" height="13" rx="4" />
              <rect x={x - 7} y="149" width="46" height="12" rx="3" />
              <path d={`M${x + 10} 40v106M${x + 22} 40v106`} stroke="#d99a55" strokeWidth="4" />
            </g>
          ))}
          <rect y="160" width="400" height="40" fill="#5b2a10" />
          <path d="M0 180h400M50 160l-20 40M150 160l-10 40M250 160l10 40M350 160l20 40" stroke="#8a4a22" strokeWidth="3" />
        </>
      );
    case "island":
      return (
        <>
          <rect width="400" height="200" fill="#38bdf8" />
          <circle cx="338" cy="44" r="26" fill="#fde047" />
          <path d="M40 48a16 16 0 0 1 30-6 14 14 0 0 1 24 12H36a10 10 0 0 1 4-6zM206 34a13 13 0 0 1 24-5 11 11 0 0 1 20 10h-47a8 8 0 0 1 3-5z" fill={W} />
          <path d="M0 112q50-12 100 0t100 0 100 0 100 0v90H0z" fill="#0284c7" />
          <path d="M0 132q50-12 100 0t100 0 100 0 100 0" stroke="#7dd3fc" strokeWidth="4" fill="none" />
          <path d="M70 118q8-34 2-64" stroke="#92602f" strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d="M72 54q-34-18-50 8 28-10 50-8zm0 0q30-24 54 0-30-4-54 0zm0 0q-24 8-22 36 10-24 22-36zm0 0q26 6 28 34-14-24-28-34z" fill="#16a34a" />
          <path d="M-20 200q70-100 210-44t230 44z" fill="#fcd58a" />
          <rect y="172" width="400" height="28" fill="#f5c26b" />
        </>
      );
    case "space":
      return (
        <>
          <rect width="400" height="200" fill="#26207a" />
          <ellipse cx="120" cy="70" rx="150" ry="60" fill="#5b3fd1" opacity=".5" />
          <ellipse cx="320" cy="110" rx="130" ry="50" fill="#a13fbf" opacity=".4" />
          {stars(SKY)}
          <circle cx="330" cy="58" r="30" fill="#fb923c" />
          <path d="M304 46q26 10 52 0M301 62q28 12 58 0" stroke="#fdba74" strokeWidth="5" fill="none" />
          <ellipse cx="330" cy="58" rx="54" ry="12" fill="none" stroke="#fde68a" strokeWidth="6" transform="rotate(-18 330 58)" />
          <circle cx="66" cy="62" r="24" fill="#38bdf8" />
          <path d="M50 52q14-10 22 2t-10 12-12-14zM74 70q10-6 14 2l-10 10z" fill="#4ade80" />
          <path d="M0 168q100-26 200-8t200-4v44H0z" fill="#a5a8c9" />
          <ellipse cx="80" cy="182" rx="24" ry="6" fill="#8286ad" /><ellipse cx="300" cy="184" rx="32" ry="7" fill="#8286ad" /><ellipse cx="190" cy="176" rx="14" ry="4" fill="#8286ad" />
        </>
      );
    case "deep":
      return (
        <>
          <rect width="400" height="200" fill="#0891a5" />
          <path d="M60 0h50L70 200H-10zM190 0h40l20 200h-80zM320 0h40l60 200h-70z" fill={W} opacity=".12" />
          {([[60, 60, 9], [84, 34, 5], [150, 80, 6], [270, 36, 10], [292, 66, 5], [350, 90, 8], [220, 60, 5]] as const).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={W} fillOpacity=".2" stroke={W} strokeOpacity=".7" strokeWidth="2.5" />)}
          <g fill="none" strokeLinecap="round" strokeWidth="10">
            <path d="M34 172q-16-24 0-46t0-42M362 172q16-22 0-42t0-36" stroke="#22c55e" />
            <path d="M58 172q12-18 0-34t2-26M334 172q-12-16 0-30" stroke="#15803d" />
          </g>
          <path d="M112 172v-26m0 10l-14-14m14 6l14-16M288 172v-22m0 8l-12-12m12 4l12-12" stroke="#fb7185" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M0 168q100-18 200 0t200 0v34H0z" fill="#f2d398" />
        </>
      );
    case "detective":
      return (
        <>
          <rect width="400" height="200" fill="#3b4a68" />
          <path d="M200 0L90 160h220z" fill="#fde68a" opacity=".28" />
          <path d="M200 0v16M176 34a24 20 0 0 1 48 0z" stroke="#1e293b" strokeWidth="4" fill="#fbbf24" />
          <rect x="18" y="26" width="100" height="134" rx="5" fill="#7a4a26" />
          <path d="M26 66h84M26 108h84" stroke="#53301a" strokeWidth="7" />
          {["#ef4444", "#22c55e", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa"].map((c, i) => <g key={c} fill={c}><rect x={30 + i * 13} y={36 + (i % 2) * 5} width="10" height={27 - (i % 2) * 5} /><rect x={30 + ((i * 5) % 6) * 13} y={78 + (i % 3) * 3} width="10" height={27 - (i % 3) * 3} /><rect x={30 + ((i * 5 + 2) % 6) * 13} y={120 + (i % 2) * 4} width="10" height={36 - (i % 2) * 4} /></g>)}
          <rect x="286" y="28" width="94" height="82" rx="5" fill="#0f1c3d" stroke="#d8dee9" strokeWidth="6" />
          <path d="M300 44l-6 14M322 40l-6 14M346 46l-6 14M368 42l-6 14M308 76l-6 14M334 72l-6 14M360 78l-6 14" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
          <rect y="160" width="400" height="40" fill="#5b3a24" />
          <path d="M0 160h400" stroke="#8a5d3b" strokeWidth="5" />
        </>
      );
    case "lab":
      return (
        <>
          <rect width="400" height="200" fill="#7a3fd6" />
          <g fill="none" strokeLinecap="round">
            <circle cx="200" cy="86" r="118" stroke="#a573f0" strokeWidth="16" strokeDasharray="120 40" />
            <circle cx="200" cy="86" r="86" stroke="#67e8f9" strokeWidth="9" strokeDasharray="70 34" />
            <circle cx="200" cy="86" r="58" stroke="#f0abfc" strokeWidth="9" strokeDasharray="44 24" />
          </g>
          {([[56, 60, 28], [344, 62, 24]] as const).map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#fff7e0" stroke="#fbbf24" strokeWidth="6" /><path d={`M${x} ${y}v${-r * 0.6}M${x} ${y}h${r * 0.45}`} stroke="#4c1d95" strokeWidth="4.5" strokeLinecap="round" /></g>)}
          {stars([[110, 30, 3], [290, 34, 3], [30, 118, 2.5], [372, 122, 3], [128, 140, 2.5], [276, 142, 2.5]])}
          <rect y="160" width="400" height="40" fill="#46208f" />
          <path d="M0 160h400" stroke="#c4b5fd" strokeWidth="4" /><path d="M20 180h50M100 180h50M180 180h50M260 180h50M340 180h50" stroke="#67e8f9" strokeWidth="5" strokeLinecap="round" />
        </>
      );
  }
}

export default function Backdrop({ scene, className = "" }: { scene: EscapeScene; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className={`absolute inset-0 h-full w-full ${className}`}>
      <Art scene={scene} />
    </svg>
  );
}
