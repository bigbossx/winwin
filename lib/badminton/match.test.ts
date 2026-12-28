import { describe, expect, it } from 'vitest'
import { match } from './fixtures'
import { fromSideOf, validateMatch, winningScore } from './match'

describe('validateMatch', () => {
  const ok = { a1: 'a', a2: 'b', b1: 'c', b2: 'd', score_a: 21, score_b: 19 }
  it('accepts doubles and singles', () => {
    expect(validateMatch(ok)).toBeNull()
    expect(validateMatch({ ...ok, a2: null, b2: null })).toBeNull()
  })
  it.each([
    ['missing player', { a1: '' }],
    ['1 vs 2', { a2: null }],
    ['same player on both sides', { b1: 'a' }],
    ['same player twice in a team', { a2: 'a' }],
    ['tie', { score_b: 21 }],
    ['negative score', { score_b: -1 }],
    ['fractional score', { score_b: 1.5 }],
    ['NaN score', { score_b: NaN }],
  ])('rejects %s', (_name, patch) => {
    expect(validateMatch({ ...ok, ...patch })).not.toBeNull()
  })
})

describe('winningScore', () => {
  it.each([[0, 21], [19, 21], [20, 22], [21, 23], [28, 30], [29, 30]])('loser %i -> winner %i', (loser, winner) => {
    expect(winningScore(loser)).toBe(winner)
  })
})

describe('fromSideOf', () => {
  it('puts the player on the left, whichever side they were on', () => {
    const m = match('ab', 'cd', 21, 15)
    expect(fromSideOf(m, 'b')).toBe(m)
    expect(fromSideOf(m, 'd')).toMatchObject({ a1: 'c', a2: 'd', b1: 'a', b2: 'b', score_a: 15, score_b: 21 })
  })
})
