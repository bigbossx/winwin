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

// Reads one typed line such as "阿伟小林 21 17 Mia老陈" or "阿伟小林赢Mia老陈 21:17":
// two names or four, and two scores in the same order as the teams.
export function parseMatchLine(line: string, players: { id: string; name: string }[]): MatchInput | { error: string } {
  let rest = line.toLowerCase()
  const found: { id: string; at: number }[] = []
  // Longest names first, blanking what was read, so 小林 isn't also read as 林.
  for (const { id, name } of [...players].sort((x, y) => y.name.length - x.name.length)) {
    const at = rest.indexOf(name.toLowerCase())
    if (at < 0) continue
    found.push({ id, at })
    rest = rest.slice(0, at) + ' '.repeat(name.length) + rest.slice(at + name.length)
  }
  found.sort((x, y) => x.at - y.at)
  const scores = [...rest.matchAll(/\d+/g)]
  if (found.length !== 2 && found.length !== 4) return { error: `认出 ${found.length} 个名字，要 2 个或 4 个` }
  if (scores.length !== 2) return { error: '要有两个比分，例如 21 17' }
  const half = found.length / 2
  const before = found.filter(f => f.at < scores[0].index).length
  if (before !== half && before !== found.length) return { error: '两边人数要一样' }
  const ids = found.map(f => f.id)
  const match: MatchInput = {
    a1: ids[0], a2: half === 2 ? ids[1] : null, b1: ids[half], b2: half === 2 ? ids[3] : null,
    score_a: Number(scores[0][0]), score_b: Number(scores[1][0]),
  }
  const error = validateMatch(match)
  return error ? { error } : match
}

// The same match with the given player's team on the left.
export function fromSideOf<M extends MatchInput>(m: M, playerId: string): M {
  if (m.a1 === playerId || m.a2 === playerId) return m
  return { ...m, a1: m.b1, a2: m.b2, b1: m.a1, b2: m.a2, score_a: m.score_b, score_b: m.score_a }
}
