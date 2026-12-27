import type { Side } from '@/lib/badminton/court'

// A badminton court in perspective, team B on the far side of the net.
// Real proportions (13.4m x 6.1m), projected onto a drawing 390 wide.
const W = 390
const H = 300
const TOP = 14 // empty strip above the court, left out of the drawing
const FAR = { y: 34, half: 112 }
const NEAR = { y: 292, half: 172 }

// u: 0 left .. 1 right, v: 0 far .. 1 near
function project(u: number, v: number): { x: number; y: number } {
  const t = v / (v + (1 - v) * 1.45) // squeezes the far half
  const half = FAR.half + (NEAR.half - FAR.half) * t
  return { x: W / 2 + (u * 2 - 1) * half, y: FAR.y + (NEAR.y - FAR.y) * t }
}

const path = (...points: [number, number][]) =>
  points.map(([u, v], i) => { const p = project(u, v); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }).join('')

const SIDE = 0.075 // singles sideline
const BACK = 0.057 // doubles long service line
const SHORT = 0.352 // short service line
const LINES = [
  `${path([0, 0], [1, 0], [1, 1], [0, 1])}Z`,
  path([SIDE, 0], [SIDE, 1]), path([1 - SIDE, 0], [1 - SIDE, 1]),
  path([0, BACK], [1, BACK]), path([0, 1 - BACK], [1, 1 - BACK]),
  path([0, SHORT], [1, SHORT]), path([0, 1 - SHORT], [1, 1 - SHORT]),
  path([0.5, 0], [0.5, SHORT]), path([0.5, 1 - SHORT], [0.5, 1]),
].join('')

// Where player i of a side stands, as CSS percentages of the drawing.
export function spot(side: Side, i: number, size: number): React.CSSProperties {
  const p = project(size === 1 ? 0.5 : i ? 0.75 : 0.25, side === 'b' ? 0.2 : 0.81)
  return { left: `${(p.x / W) * 100}%`, top: `${((p.y - TOP) / (H - TOP)) * 100}%`, transform: 'translate(-50%, -50%)' }
}

export default function CourtDrawing({ children, shuttle = false }: { children?: React.ReactNode; shuttle?: boolean }) {
  const left = project(0, 0.5)
  const right = project(1, 0.5)
  return (
    <div className="relative w-full max-w-[520px] mx-auto">
      <svg aria-hidden viewBox={`0 ${TOP} ${W} ${H - TOP}`} className="block w-full h-auto overflow-visible">
        <path d={`M${W / 2 - FAR.half - 14} ${FAR.y - 12}H${W / 2 + FAR.half + 14}L${W / 2 + NEAR.half + 23} ${H}H${W / 2 - NEAR.half - 23}Z`} className="fill-cobalt" />
        <path d={LINES} fill="none" className="stroke-white" strokeWidth="3" strokeLinejoin="round" />
        <path d={`M${left.x - 6} ${left.y - 30}H${right.x + 6}V${left.y}H${left.x - 6}Z`} className="fill-white" fillOpacity=".26" />
        <path d={`M${left.x - 6} ${left.y - 30}H${right.x + 6}`} className="stroke-white" strokeWidth="5" />
        <path d={`M${left.x - 6} ${left.y - 34}V${left.y + 6}M${right.x + 6} ${left.y - 34}V${left.y + 6}`} className="stroke-ink" strokeWidth="5" strokeLinecap="round" />
        {shuttle && (
          <>
            <path d="M112 206C126 74 190 8 262 26" fill="none" className="stroke-lemon" strokeWidth="4" strokeDasharray="1 11" strokeLinecap="round" />
            <g transform="translate(270 28) rotate(98) scale(.8)">
              <path d="M-9 0-24-44H24L9 0Z" className="fill-white" />
              <path d="M-4 0-9-44M4 0 9-44M-19-28H19" className="stroke-ink" strokeWidth="2" fill="none" />
              <path d="M-10 0H10V5A10 10 0 0 1-10 5Z" className="fill-ink" />
            </g>
          </>
        )}
      </svg>
      {children}
    </div>
  )
}
