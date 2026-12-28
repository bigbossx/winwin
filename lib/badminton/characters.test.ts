import { describe, expect, it } from 'vitest'
import { CHARACTER_KEYS, characterOf, isCharacter } from './characters'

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
