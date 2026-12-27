import { describe, expect, it } from 'vitest'
import { match, players } from './fixtures'
import { byFrequency, computeStats, computeRelations, type MatchResult } from './stats'

const statOf = (ms: MatchResult[], id: string) => computeStats(players, ms).find(s => s.player.id === id)

describe('computeStats', () => {
  it('credits both partners in doubles', () => {
    const ms = [match('ab', 'cd', 21, 15)]
    expect(statOf(ms, 'a')).toMatchObject({ played: 1, wins: 1, win_rate: 1, point_diff: 6, streak: 1 })
    expect(statOf(ms, 'b')).toMatchObject({ wins: 1, point_diff: 6 })
    expect(statOf(ms, 'd')).toMatchObject({ played: 1, wins: 0, win_rate: 0, point_diff: -6, streak: -1 })
  })
  it('omits players without matches', () => {
    expect(statOf([match('a', 'b', 21, 1)], 'idle')).toBeUndefined()
  })
  it('derives the streak by event date, then entry order, regardless of input order', () => {
    const ms = [
      match('a', 'b', 21, 10, '2026-01-02', 2),
      match('a', 'b', 21, 10, '2026-01-02', 1),
      match('a', 'b', 10, 21, '2026-01-01', 9), // older event entered last
    ]
    expect(statOf(ms, 'a')).toMatchObject({ wins: 2, streak: 2 })
    expect(statOf(ms, 'b')).toMatchObject({ wins: 1, streak: -2 })
  })
  it('ranks by wins, then win rate, then point difference', () => {
    const ms = [match('a', 'd', 21, 10), match('b', 'd', 21, 5), match('c', 'd', 21, 19), match('d', 'c', 21, 19)]
    // everyone has 1 win; c is 50%, d is 25%
    expect(computeStats(players, ms).map(s => s.player.id)).toEqual(['b', 'a', 'c', 'd'])
  })
})

describe('computeRelations', () => {
  const win = (us: string, them: string) => match(us, them, 21, 10)
  it('counts partners and opponents from the player\'s point of view on either side', () => {
    const r = computeRelations('a', [win('ab', 'cd'), win('cd', 'ba'), win('a', 'c')])
    expect(r.partners).toEqual([{ id: 'b', played: 2, wins: 1 }])
    expect(r.opponents).toEqual([{ id: 'c', played: 3, wins: 2 }, { id: 'd', played: 2, wins: 1 }])
  })
  it('needs three games before naming a best partner or a nemesis', () => {
    const two = [win('ab', 'cd'), win('ab', 'cd')]
    expect(computeRelations('a', two).best).toBeNull()
    expect(computeRelations('a', [...two, win('ab', 'cd')]).best).toMatchObject({ id: 'b', wins: 3 })
    expect(computeRelations('c', two).nemesis).toBeNull()
    expect(computeRelations('c', [...two, win('ab', 'cd')]).nemesis).toMatchObject({ wins: 0, played: 3 })
  })
  it('never calls a losing partner best, or a beaten opponent a nemesis', () => {
    const r = computeRelations('a', [win('cd', 'ab'), win('cd', 'ab'), win('cd', 'ab'), win('a', 'x'), win('a', 'x'), win('a', 'x')])
    expect(r.best).toBeNull()
    expect(r.nemesis?.id).not.toBe('x')
  })
})

describe('byFrequency', () => {
  it('puts regulars first and keeps the order of the rest', () => {
    const order = byFrequency(players, [match('d', 'c', 21, 1), match('d', 'b', 21, 1), match('d', 'c', 21, 1)])
    expect(order.map(p => p.id)).toEqual(['d', 'c', 'b', 'a', 'idle'])
  })
})
