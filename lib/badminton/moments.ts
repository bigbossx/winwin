// Highlights read off the scores, as pure functions (no DB access).

import type { MatchInput } from './match'
import { computeStats, type MatchResult } from './stats'

export function tagOf({ score_a, score_b }: MatchInput): string | null {
  const [lost, won] = [score_a, score_b].sort((x, y) => x - y)
  if (won - lost === 1 || won > 21) return '打到最后才赢'
  if (lost * 2 < won) return '大比分赢球'
  return null
}

const MIN_STREAK = 3

// Each player's longest winning run in these matches, longest first.
export function winningStreaks(players: { id: string; name: string }[], matches: MatchResult[]) {
  const ordered = [...matches].sort((x, y) => x.date.localeCompare(y.date) || x.created_at.localeCompare(y.created_at))
  const best = new Map<string, number>()
  ordered.forEach((_, i) => {
    for (const { player, streak } of computeStats(players, ordered.slice(0, i + 1))) {
      if (streak > (best.get(player.id) ?? 0)) best.set(player.id, streak)
    }
  })
  return players
    .map(({ id, name }) => ({ id, name, wins: best.get(id) ?? 0 }))
    .filter(s => s.wins >= MIN_STREAK)
    .sort((x, y) => y.wins - x.wins)
}
