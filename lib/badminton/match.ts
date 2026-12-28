// The rules of a single game, as pure functions (no DB access).

export interface MatchInput {
  a1: string
  a2: string | null
  b1: string
  b2: string | null
  score_a: number
  score_b: number
}

// Everyone on court.
export function playerIds(m: MatchInput): string[] {
  return [m.a1, m.a2, m.b1, m.b2].filter(id => !!id) as string[]
}

// Returns an error message, or null when the match is valid.
export function validateMatch(m: MatchInput): string | null {
  if (!m.a1 || !m.b1) return '两边都要选人'
  if (!m.a2 !== !m.b2) return '两边人数要一样'
  const ids = playerIds(m)
  if (new Set(ids).size !== ids.length) return '同一个人不能上场两次'
  if (![m.score_a, m.score_b].every(s => Number.isInteger(s) && s >= 0)) return '比分要填整数'
  if (m.score_a === m.score_b) return '比分不能打平'
  return null
}

// The winner's score that goes with a loser's score: 21, or two clear points
// after 20-all, capped at 30.
export function winningScore(loser: number): number {
  return loser < 20 ? 21 : Math.min(loser + 2, 30)
}

// The same match with the given player's team on the left.
export function fromSideOf<M extends MatchInput>(m: M, playerId: string): M {
  if (m.a1 === playerId || m.a2 === playerId) return m
  return { ...m, a1: m.b1, a2: m.b2, b1: m.a1, b2: m.a2, score_a: m.score_b, score_b: m.score_a }
}
