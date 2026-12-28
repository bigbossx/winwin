import { describe, expect, it } from 'vitest'
import { addMissing, splitNames } from './names'

describe('names', () => {
  it('splits on spaces, punctuation and new lines, without repeats', () => {
    expect(splitNames(' 阿伟 小林、Mia，老陈\n大刘,mia;阿杰 ')).toEqual(['阿伟', '小林', 'Mia', '老陈', '大刘', '阿杰'])
    expect(splitNames(' 、 ')).toEqual([])
  })
  it('adds only people who are not in the list yet', () => {
    expect(addMissing([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'c' }])).toEqual([{ id: 'c' }, { id: 'a' }, { id: 'b' }])
  })
})
