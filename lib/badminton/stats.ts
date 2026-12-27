// Standings and head-to-head records, as pure functions (no DB access).
// Always derived from match rows, never stored, so correcting or deleting a
// match can't leave stale numbers behind.

import { fromSideOf, playerIds, type MatchInput } from './match'

// A match with what is needed to put it in order.
export interface MatchResult extends MatchInput {
  date: string
  created_at: string
}

export interface PlayerStats {
  player: { id: string; name: string }
  played: number
  wins: number
  win_rate: number
  point_diff: number
  streak: number // current run: 3 = won last 3, -2 = lost last 2
}

// Only players with at least one match are listed.
// Sorted by wins → win rate → point difference → name.
export function computeStats(
  players: { id: string; name: string }[],
  matches: MatchResult[],
): PlayerStats[] {
  const ordered = [...matches].sort(
    (x, y) => x.date.localeCompare(y.date) || x.created_at.localeCompare(y.created_at),
  )
  const byId = new Map<string, Omit<PlayerStats, 'player' | 'win_rate'>>()

  const record = (id: string | null, diff: number) => {
    if (!id) return
    const s = byId.get(id) ?? { played: 0, wins: 0, point_diff: 0, streak: 0 }
    s.played++
    s.point_diff += diff
    if (diff > 0) {
      s.wins++
      s.streak = s.streak > 0 ? s.streak + 1 : 1
    } else {
      s.streak = s.streak < 0 ? s.streak - 1 : -1
    }
    byId.set(id, s)
  }

  for (const m of ordered) {
    const diff = m.score_a - m.score_b
    record(m.a1, diff)
    record(m.a2, diff)
    record(m.b1, -diff)
    record(m.b2, -diff)
  }

  return players
    .flatMap(({ id, name }) => {
      const s = byId.get(id)
      return s ? [{ player: { id, name }, ...s, win_rate: s.wins / s.played }] : []
    })
    .sort((x, y) =>
      y.wins - x.wins ||
      y.win_rate - x.win_rate ||
      y.point_diff - x.point_diff ||
      x.player.name.localeCompare(y.player.name))
}

// One player's record together with, or against, one other person.
export interface Relation {
  id: string
  played: number
  wins: number // of the player whose page this is
}

// Fewer games than this say nothing about a partner or an opponent.
export const MIN_GAMES = 3

const rate = (r: Relation) => r.wins / r.played

// `matches` must all include the player. Lists are most-played first; best and
// nemesis are null until someone has enough games and fits the name.
export function computeRelations(playerId: string, matches: MatchInput[]) {
  const partners = new Map<string, Relation>()
  const opponents = new Map<string, Relation>()
  const count = (map: Map<string, Relation>, id: string | null, won: boolean) => {
    if (!id || id === playerId) return
    const r = map.get(id) ?? { id, played: 0, wins: 0 }
    map.set(id, { id, played: r.played + 1, wins: r.wins + (won ? 1 : 0) })
  }
  for (const match of matches) {
    const m = fromSideOf(match, playerId)
    const won = m.score_a > m.score_b
    count(partners, m.a1, won)
    count(partners, m.a2, won)
    count(opponents, m.b1, won)
    count(opponents, m.b2, won)
  }
  const mostPlayed = (map: Map<string, Relation>) => [...map.values()].sort((x, y) => y.played - x.played || y.wins - x.wins)
  const enough = (rs: Relation[]) => rs.filter(r => r.played >= MIN_GAMES)
  const lists = { partners: mostPlayed(partners), opponents: mostPlayed(opponents) }
  return {
    ...lists,
    best: enough(lists.partners).filter(r => rate(r) >= 0.5).sort((x, y) => rate(y) - rate(x))[0] ?? null,
    nemesis: enough(lists.opponents).filter(r => rate(r) < 0.5).sort((x, y) => rate(x) - rate(y))[0] ?? null,
  }
}

// Regulars first, so picking who played takes fewer taps; the rest keep their order.
export function byFrequency<P extends { id: string }>(players: P[], matches: MatchInput[]): P[] {
  const played = new Map<string, number>()
  for (const m of matches) for (const id of playerIds(m)) played.set(id, (played.get(id) ?? 0) + 1)
  return [...players].sort((x, y) => (played.get(y.id) ?? 0) - (played.get(x.id) ?? 0))
}
