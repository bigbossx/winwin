import { describe, expect, it } from 'vitest'
import { match } from './fixtures'
import { fromSideOf, parseMatchLine, validateMatch, winningScore } from './match'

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

describe('parseMatchLine', () => {
  const who = ['阿伟', '小林', 'Mia', '老陈', '林', '7号'].map(name => ({ id: name, name }))
  const read = (line: string) => {
    const r = parseMatchLine(line, who)
    return 'error' in r ? r.error : [r.a1, r.a2, r.score_a, r.score_b, r.b1, r.b2]
  }
  it('reads doubles with scores between or after the names', () => {
    const expected = ['阿伟', '小林', 21, 17, 'Mia', '老陈']
    expect(read('阿伟小林 21 17 Mia老陈')).toEqual(expected)
    expect(read('阿伟、小林赢mia、老陈 21：17')).toEqual(expected)
  })
  it('reads singles, and names that contain other names or digits', () => {
    expect(read('小林 21比18 林')).toEqual(['小林', null, 21, 18, '林', null])
    expect(read('7号 21 9 阿伟')).toEqual(['7号', null, 21, 9, '阿伟', null])
  })
  it.each([
    ['阿伟小林 21 17 Mia张三', '认出 3 个名字，要 2 个或 4 个'],
    ['阿伟 21 小林', '要有两个比分，例如 21 17'],
    ['阿伟 21 17 小林Mia老陈', '两边人数要一样'],
    ['阿伟 21 21 小林', '比分不能打平'],
  ])('explains %j', (line, error) => expect(read(line)).toBe(error))
})

describe('fromSideOf', () => {
  it('puts the player on the left, whichever side they were on', () => {
    const m = match('ab', 'cd', 21, 15)
    expect(fromSideOf(m, 'b')).toBe(m)
    expect(fromSideOf(m, 'd')).toMatchObject({ a1: 'c', a2: 'd', b1: 'a', b2: 'b', score_a: 15, score_b: 21 })
  })
})
