import { describe, expect, it } from 'vitest'
import { CHARACTER_KEYS, characterOf, isCharacter, suggestCharacters } from './characters'

describe('characterOf', () => {
  it('uses what was picked, and otherwise always the same one', () => {
    expect(characterOf('x', 'panda')).toBe('panda')
    expect(characterOf('x', null)).toBe(characterOf('x'))
    expect(CHARACTER_KEYS).toContain(characterOf('x', 'unicorn'))
  })
  it('knows its own keys only', () => {
    expect(isCharacter('dino')).toBe(true)
    for (const key of ['toString', '', null, 3]) expect(isCharacter(key)).toBe(false)
  })
})

describe('suggestCharacters', () => {
  it('keeps picks and gives the rest ones nobody has', () => {
    const got = suggestCharacters(3, ['tiger', 'rabbit'], [undefined, 'panda'])
    expect(got[1]).toBe('panda')
    expect(new Set([...got, 'tiger', 'rabbit']).size).toBe(5)
  })
  it('repeats once all are taken', () => {
    expect(suggestCharacters(2, CHARACTER_KEYS)).toHaveLength(2)
    expect(new Set(suggestCharacters(12, [])).size).toBe(12)
  })
})
