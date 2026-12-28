import { describe, expect, it } from 'vitest'
import { match, players } from './fixtures'
import { pairsOf, recapOf } from './recap'

describe('pairsOf', () => {
  it('counts a pair whichever side and order they are in, and skips singles', () => {
    expect(pairsOf([match('ab', 'cd', 21, 15), match('dc', 'ba', 21, 15), match('a', 'b', 21, 3)])).toEqual([
      { ids: ['a', 'b'], played: 2, wins: 1 }, { ids: ['c', 'd'], played: 2, wins: 1 },
    ])
  })
})

describe('recapOf', () => {
  it('names the best player, the best pair and the closest game', () => {
    const close = match('ab', 'cd', 30, 29)
    const recap = recapOf(players, [match('ab', 'cd', 21, 20), close, match('ac', 'bd', 21, 5)])
    expect(recap).toMatchObject({ people: ['a', 'b', 'c', 'd'], best: { player: { id: 'a' }, wins: 3 }, pair: { ids: ['a', 'b'], wins: 2 } })
    expect(recap.closest).toBe(close)
  })
  it('leaves out what a day did not have', () => {
    expect(recapOf(players, [])).toEqual({ people: [], best: null, pair: null, closest: null })
    expect(recapOf(players, [match('ab', 'cd', 21, 5)])).toMatchObject({ pair: null, closest: null })
  })
})
