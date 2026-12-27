import { describe, expect, it } from 'vitest'
import { courtOf, emptyCourt, enter, isFull, matchOf, swap, toggleSize } from './court'
import { match } from './fixtures'

const doubles = courtOf(match('ab', 'cd', 21, 15))

describe('court', () => {
  it('turns a match into a court and back', () => {
    expect(doubles).toEqual({ a: ['a', 'b'], b: ['c', 'd'] })
    expect(matchOf(doubles, { a: 21, b: 15 })).toEqual({ a1: 'a', a2: 'b', b1: 'c', b2: 'd', score_a: 21, score_b: 15 })
    expect(matchOf(courtOf(match('a', 'b', 9, 21)), { a: 9, b: 21 })).toMatchObject({ a2: null, b2: null })
  })
  it('fills the near side first', () => {
    const court = ['a', 'b', 'c'].reduce(enter, emptyCourt)
    expect(court).toEqual({ a: ['a', 'b'], b: ['c', null] })
    expect(isFull(court)).toBe(false)
    expect(isFull(enter(court, 'd'))).toBe(true)
  })
  it('swaps two players on court, or one with someone off court', () => {
    expect(swap(doubles, 'b', 'c')).toEqual({ a: ['a', 'c'], b: ['b', 'd'] })
    expect(swap(doubles, 'x', 'a')).toEqual({ a: ['x', 'b'], b: ['c', 'd'] })
  })
  it('switches between doubles and singles', () => {
    expect(toggleSize(doubles)).toEqual({ a: ['a'], b: ['c'] })
    expect(toggleSize(toggleSize(doubles))).toEqual({ a: ['a', null], b: ['c', null] })
  })
})
