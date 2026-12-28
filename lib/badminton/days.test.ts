import { describe, expect, it } from 'vitest'
import { groupDays, placeOf } from './days'
import { match } from './fixtures'

const venue = (name: string) => ({ id: name, name, address: null, photo_url: null, location: null })
const played = (event_id: string, id: string) => ({ ...match('ab', 'cd', 21, 15), id, event_id, note: null })

describe('groupDays', () => {
  it('puts everything of one date together, newest day first', () => {
    const days = groupDays(
      [{ id: 'e1', date: '2026-12-20', venue: null }, { id: 'e2', date: '2026-12-28', venue: venue('东馆') }, { id: 'e3', date: '2026-12-28', venue: venue('西馆') }],
      [played('e3', 'm4'), played('e2', 'm3'), played('e3', 'm2'), played('e1', 'm1'), played('gone', 'm0')],
    )
    expect(days.map(d => [d.date, placeOf(d), d.matches.map(m => m.id)])).toEqual([
      ['2026-12-28', '东馆、西馆', ['m4', 'm3', 'm2']],
      ['2026-12-20', '没记球馆', ['m1']],
    ])
  })
})
