// Shared by the tests in this folder.
import type { MatchResult } from './stats'

export const players = ['a', 'b', 'c', 'd', 'idle'].map(id => ({ id, name: id.toUpperCase() }))

// match('ab', 'cd', 21, 15): a and b beat c and d
export function match(a: string, b: string, score_a: number, score_b: number, date = '2026-01-01', n = 0): MatchResult {
  return {
    a1: a[0], a2: a[1] ?? null, b1: b[0], b2: b[1] ?? null, score_a, score_b,
    date, created_at: `2026-02-01T00:00:0${n}Z`,
  }
}
