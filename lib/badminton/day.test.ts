import { describe, expect, it } from 'vitest'
import { formatDay, todayInChina } from './day'

describe('formatDay', () => {
  it('shows month, day and weekday', () => {
    expect(formatDay('2026-12-27')).toBe('12月27日 周日')
    expect(formatDay('2027-01-01')).toBe('1月1日 周五')
  })
})

describe('todayInChina', () => {
  it('rolls over at midnight China time', () => {
    expect(todayInChina(new Date('2026-12-26T15:59:00Z'))).toBe('2026-12-26')
    expect(todayInChina(new Date('2026-12-26T16:00:00Z'))).toBe('2026-12-27')
  })
})
