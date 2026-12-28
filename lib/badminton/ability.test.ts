import { describe, expect, it } from 'vitest'
import { computeAbilities, MIN_RATED, SKILLS, strengthOf } from './ability'
import { match, players } from './fixtures'

const many = (n: number, ...args: Parameters<typeof match>) => Array.from({ length: n }, () => match(...args))

describe('computeAbilities', () => {
  it('rates only people with enough games and counts down for the rest', () => {
    const { rated, waiting } = computeAbilities(players, [...many(MIN_RATED, 'a', 'b', 21, 10), match('c', 'a', 21, 10)])
    expect(rated.map(a => a.player.id)).toEqual(['a', 'b'])
    expect(waiting).toEqual([{ player: players[2], played: 1 }])
  })
  it('gives a winner more than a loser, within 10 to 99', () => {
    const { rated: [a, b] } = computeAbilities(players, many(20, 'a', 'b', 21, 2))
    for (const key of ['win', 'attack', 'defence'] as const) expect(a.skills[key]).toBeGreaterThan(b.skills[key])
    for (const { key } of SKILLS) for (const x of [a, b]) {
      expect(x.skills[key]).toBeGreaterThanOrEqual(10)
      expect(x.skills[key]).toBeLessThanOrEqual(99)
    }
    expect(a.overall).toBeGreaterThan(b.overall)
  })
  it('calls everyone average where there is nothing to compare', () => {
    const { rated: [a] } = computeAbilities(players, many(5, 'a', 'b', 21, 2))
    expect(a.skills).toMatchObject({ clutch: 60, partner: 60, stamina: 60 }) // no close games, singles, same days
  })
  it('does not depend on which side someone is entered on', () => {
    const skills = (ms: ReturnType<typeof many>) => computeAbilities(players, ms).rated.map(a => [a.player.id, a.skills])
    expect(skills(many(6, 'ab', 'cd', 21, 19))).toEqual(skills(many(6, 'cd', 'ab', 19, 21)))
  })
  it('handles nobody at all', () => {
    expect(computeAbilities([], [])).toEqual({ rated: [], waiting: [] })
  })
})

describe('strengthOf', () => {
  it('names a clear strength only', () => {
    const { rated } = computeAbilities(players, [...many(5, 'ab', 'cd', 21, 19), ...many(5, 'ab', 'cd', 10, 21)])
    expect(strengthOf(rated.find(a => a.player.id === 'a')!)).toBe('抗压')
    expect(strengthOf({ ...rated[0], skills: { win: 60, attack: 60, clutch: 60, stamina: 60, partner: 60, defence: 60 } })).toBeNull()
  })
})
