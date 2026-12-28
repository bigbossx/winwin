// What is worth telling about a day, as pure functions (no DB access).
import type { MatchInput } from './match'
import { computeStats, type MatchResult, type PlayerStats } from './stats'

export interface Pair {
  ids: [string, string]
  played: number
  wins: number
}

const pairKey = (ids: string[]) => [...ids].sort().join()

// Everyone who teamed up, in the order they first appear in `matches`.
export function pairsOf(matches: MatchInput[]): Pair[] {
  const pairs = new Map<string, Pair>()
  const count = (x: string, y: string | null, won: boolean) => {
    if (!y) return
    const key = pairKey([x, y])
    const pair = pairs.get(key) ?? { ids: [x, y], played: 0, wins: 0 }
    pairs.set(key, { ...pair, played: pair.played + 1, wins: pair.wins + (won ? 1 : 0) })
  }
  for (const m of matches) {
    count(m.a1, m.a2, m.score_a > m.score_b)
    count(m.b1, m.b2, m.score_b > m.score_a)
  }
  return [...pairs.values()]
}

const MIN_TOGETHER = 2 // one win together is no partnership yet
const CLOSE = 3 // points apart, at most

export interface Recap<M> {
  people: string[] // best first
  best: PlayerStats | null
  pair: Pair | null
  closest: M | null
}

export function recapOf<M extends MatchResult>(players: { id: string; name: string }[], matches: M[]): Recap<M> {
  const gap = (m: M) => Math.abs(m.score_a - m.score_b)
  const total = (m: M) => m.score_a + m.score_b
  const stats = computeStats(players, matches)
  return {
    people: stats.map(s => s.player.id),
    best: stats[0] ?? null,
    pair: pairsOf(matches).filter(p => p.played >= MIN_TOGETHER && p.wins > p.played / 2)
      .sort((x, y) => y.wins - x.wins || x.played - y.played)[0] ?? null,
    closest: matches.filter(m => gap(m) <= CLOSE).sort((x, y) => gap(x) - gap(y) || total(y) - total(x))[0] ?? null,
  }
}
