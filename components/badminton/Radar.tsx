import { SKILLS, type Ability } from '@/lib/badminton/ability'

const R = 100
const at = (i: number, value: number): [number, number] => {
  const angle = (Math.PI / 3) * i - Math.PI / 2
  return [(R * value * Math.cos(angle)) / 100, (R * value * Math.sin(angle)) / 100]
}
const hexagon = (value: (i: number) => number) => SKILLS.map((_, i) => at(i, value(i)).map(n => n.toFixed(1)).join()).join(' ')

// A player's six skills. Small ones carry no labels: the list beside them does.
export default function Radar({ skills, small = false, className }: { skills: Ability['skills']; small?: boolean; className: string }) {
  const label = SKILLS.map(s => `${s.label} ${skills[s.key]}`).join('，')
  return (
    <svg role="img" aria-label={label} viewBox={small ? '-104 -104 208 208' : '-160 -140 320 280'} className={className}>
      <polygon points={hexagon(() => 100)} className="fill-white stroke-line" strokeWidth={small ? 4 : 1.5} />
      {!small && (
        <>
          {[20, 40, 80].map(v => <polygon key={v} points={hexagon(() => v)} fill="none" className="stroke-line" strokeWidth="1" />)}
          {SKILLS.map((s, i) => { const [x, y] = at(i, 100); return <line key={s.key} x2={x} y2={y} className="stroke-line" strokeWidth="1" /> })}
        </>
      )}
      <polygon points={hexagon(i => skills[SKILLS[i].key])} className="fill-cobalt stroke-cobalt" fillOpacity=".22" strokeWidth={small ? 7 : 2.5} strokeLinejoin="round" />
      {!small && (
        <>
          {/* 60: the group's average */}
          <polygon points={hexagon(() => 60)} fill="none" className="stroke-soft" strokeWidth="1.5" strokeDasharray="4 4" />
          {SKILLS.map((s, i) => {
            const [x, y] = at(i, skills[s.key])
            const [lx, ly] = at(i, 124)
            return (
              <g key={s.key}>
                <circle cx={x} cy={y} r="4.5" className="fill-cobalt stroke-white" strokeWidth="2" />
                <text x={lx} y={ly - 3} textAnchor="middle" className="fill-ink text-[13px]">{s.label}</text>
                <text x={lx} y={ly + 15} textAnchor="middle" className="fill-ink poster text-[20px]">{skills[s.key]}</text>
              </g>
            )
          })}
        </>
      )}
    </svg>
  )
}

export function SkillsExplained() {
  return (
    <details className="text-sm">
      <summary className="min-h-11 flex items-center font-bold underline underline-offset-4 cursor-pointer">能力值怎么算的</summary>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {SKILLS.map(s => <div key={s.key} className="contents"><dt className="font-bold">{s.label}</dt><dd className="text-soft">{s.meaning}</dd></div>)}
      </dl>
      <p className="text-soft mt-2">全部从比分算出来，和球友互相比：60 是大家的平均水平（虚线），越高越突出。</p>
    </details>
  )
}
