// Six skills per player, read off the scores, as pure functions (no DB access).
import { fromSideOf, playerIds } from './match'
import type { MatchResult } from './stats'

export const SKILLS = [
  { key: 'win', label: '胜率', meaning: '赢了几成的局' },
  { key: 'attack', label: '进攻', meaning: '每局能拿到多少分，输了也算' },
  { key: 'clutch', label: '抗压', meaning: '分差 3 分以内的局赢了几成' },
  { key: 'stamina', label: '体力', meaning: '来一天平均打几局' },
  { key: 'partner', label: '百搭', meaning: '跟不同搭档都能赢' },
  { key: 'defence', label: '防守', meaning: '能压住对手多少分' },
] as const
export type Skill = (typeof SKILLS)[number]['key']

export interface Ability {
  player: { id: string; name: string }
  played: number
  wins: number
  skills: Record<Skill, number>
  overall: number
}

// Fewer games than this say too little about someone.
export const MIN_RATED = 5
const AVERAGE = 60 // what the group's average player gets
const SPREAD = 15 // points per standard deviation
const PRIOR = 3 // imaginary average results, so a few lucky games don't decide
const CLOSE = 3

interface Sample { sum: number; n: number }
const add = (s: Sample, x: number) => { s.sum += x; s.n++ }
const rate = (s: Sample) => (s.n ? s.sum / s.n : 0)

function samplesOf(id: string, matches: MatchResult[]): Record<Skill, Sample> {
  const s = Object.fromEntries(SKILLS.map(({ key }) => [key, { sum: 0, n: 0 }])) as Record<Skill, Sample>
  const days = new Map<string, number>()
  const partners = new Map<string, Sample>()
  for (const match of matches) {
    const m = fromSideOf(match, id)
    const won = m.score_a > m.score_b ? 1 : 0
    const winning = Math.max(m.score_a, m.score_b)
    add(s.win, won)
    add(s.attack, m.score_a / winning)
    add(s.defence, 1 - m.score_b / winning)
    if (Math.abs(m.score_a - m.score_b) <= CLOSE) add(s.clutch, won)
    days.set(m.date, (days.get(m.date) ?? 0) + 1)
    const partner = m.a1 === id ? m.a2 : m.a1
    if (partner) {
      const together = partners.get(partner) ?? { sum: 0, n: 0 }
      add(together, won)
      partners.set(partner, together)
    }
  }
  for (const games of days.values()) add(s.stamina, games)
  for (const together of partners.values()) add(s.partner, rate(together)) // each partner counts once
  return s
}

// `rated` is best first. `waiting` have played, but not enough yet.
export function computeAbilities(players: { id: string; name: string }[], matches: MatchResult[]) {
  const own = new Map<string, MatchResult[]>()
  for (const m of matches) for (const id of playerIds(m)) own.set(id, [...(own.get(id) ?? []), m])

  const enough = players.filter(p => (own.get(p.id)?.length ?? 0) >= MIN_RATED)
  const samples = enough.map(p => samplesOf(p.id, own.get(p.id)!))
  const skills = enough.map(() => ({}) as Record<Skill, number>)
  for (const { key } of SKILLS) {
    const all = samples.map(s => s[key])
    const usual = rate({ sum: all.reduce((t, s) => t + s.sum, 0), n: all.reduce((t, s) => t + s.n, 0) })
    const values = all.map(s => (s.sum + PRIOR * usual) / (s.n + PRIOR))
    const mean = values.reduce((t, v) => t + v, 0) / values.length
    const deviation = Math.sqrt(values.reduce((t, v) => t + (v - mean) ** 2, 0) / values.length)
    values.forEach((v, i) => {
      const score = deviation < 1e-9 ? AVERAGE : AVERAGE + (SPREAD * (v - mean)) / deviation
      skills[i][key] = Math.round(Math.min(99, Math.max(10, score)))
    })
  }

  const rated: Ability[] = enough.map((player, i) => ({
    player,
    played: samples[i].win.n,
    wins: samples[i].win.sum,
    skills: skills[i],
    overall: Math.round(SKILLS.reduce((t, { key }) => t + skills[i][key], 0) / SKILLS.length),
  })).sort((x, y) => y.overall - x.overall || y.wins / y.played - x.wins / x.played || x.player.name.localeCompare(y.player.name))

  const waiting = players
    .map(player => ({ player, played: own.get(player.id)?.length ?? 0 }))
    .filter(w => w.played > 0 && w.played < MIN_RATED)
    .sort((x, y) => y.played - x.played)
  return { rated, waiting }
}

// What someone stands out in; null when nothing is clearly above average.
export function strengthOf({ skills }: Ability): string | null {
  const best = [...SKILLS].sort((x, y) => skills[y.key] - skills[x.key])[0]
  return skills[best.key] >= AVERAGE + 5 ? best.label : null
}
