import { describe, expect, it } from 'vitest'
import { match } from './fixtures'
import { fromSideOf, overtimeScores, targetOf, validateMatch } from './match'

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

describe('overtimeScores', () => {
  it('has the deciding point, two clear points, and the cap', () => {
    expect(overtimeScores(11)).toEqual([[11, 10], [12, 10], [13, 11], [14, 12], [15, 13], [15, 14]])
    expect(overtimeScores(21)[0]).toEqual([21, 20])
    expect(overtimeScores(21).slice(-2)).toEqual([[30, 28], [30, 29]])
  })
})

describe('targetOf', () => {
  it.each([[11, 11], [15, 15], [21, 21], [26, 21], [17, 21]])('a game won with %i was to %i', (won, target) => {
    expect(targetOf(won)).toBe(target)
  })
})

describe('fromSideOf', () => {
  it('puts the player on the left, whichever side they were on', () => {
    const m = match('ab', 'cd', 21, 15)
    expect(fromSideOf(m, 'b')).toBe(m)
    expect(fromSideOf(m, 'd')).toMatchObject({ a1: 'c', a2: 'd', b1: 'a', b2: 'b', score_a: 15, score_b: 21 })
  })
})
