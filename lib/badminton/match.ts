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

// What a game is played to, and where extra points end.
export const TARGETS = { 21: 30, 15: 21, 11: 15 } as const
export type Target = keyof typeof TARGETS

// The most likely target of a finished game.
export function targetOf(winning: number): Target {
  return winning === 11 || winning === 15 ? winning : 21
}

// Winning and losing score of every game that went past one point short of the
// target: two clear points, or one when the group plays a deciding point.
export function overtimeScores(target: Target): [number, number][] {
  const cap = TARGETS[target]
  const scores: [number, number][] = [[target, target - 1]]
  for (let won = target + 1; won <= cap; won++) scores.push([won, won - 2])
  return [...scores, [cap, cap - 1]]
}

// The same match with the given player's team on the left.
export function fromSideOf<M extends MatchInput>(m: M, playerId: string): M {
  if (m.a1 === playerId || m.a2 === playerId) return m
  return { ...m, a1: m.b1, a2: m.b2, b1: m.a1, b2: m.a2, score_a: m.score_b, score_b: m.score_a }
}
