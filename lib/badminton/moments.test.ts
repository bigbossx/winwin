import { describe, expect, it } from 'vitest'
import { tagOf, winningStreaks } from './moments'

const game = (score_a: number, score_b: number, n = 0) => ({ a1: 'a', a2: null, b1: 'b', b2: null, score_a, score_b, date: '2026-12-28', created_at: String(n) })

describe('tagOf', () => {
  it('marks overtime and one-sided games, whoever won', () => {
    expect(tagOf(game(22, 24))).toBe('打到最后才赢')
    expect(tagOf(game(10, 21))).toBe('大比分赢球')
    expect(tagOf(game(21, 20))).toBe('打到最后才赢')
    expect(tagOf(game(11, 5))).toBe('大比分赢球')
    expect(tagOf(game(21, 11))).toBeNull()
  })
})

describe('winningStreaks', () => {
  it('finds a run that was already broken, whatever order the matches come in', () => {
    const matches = [game(21, 9, 1), game(21, 9, 2), game(21, 9, 3), game(9, 21, 4), game(21, 9, 5)].reverse()
    expect(winningStreaks([{ id: 'a', name: '阿伟' }, { id: 'b', name: 'Mia' }], matches)).toEqual([{ id: 'a', name: '阿伟', wins: 3 }])
  })
})
