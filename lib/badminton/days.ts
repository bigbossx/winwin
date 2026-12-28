// Everything played on one date is one day, however many venues it took.
import type { Match, Outing, Venue } from './queries'

export interface Day {
  date: string
  outings: Outing[]
  venues: Venue[]
  matches: Match[] // newest first, like the input
}

// Newest day first. Matches of other outings are ignored.
export function groupDays(outings: Outing[], matches: Match[]): Day[] {
  const days = new Map<string, Day>()
  for (const outing of outings) {
    const day = days.get(outing.date) ?? { date: outing.date, outings: [], venues: [], matches: [] }
    day.outings.push(outing)
    if (outing.venue && !day.venues.some(v => v.id === outing.venue!.id)) day.venues.push(outing.venue)
    days.set(outing.date, day)
  }
  const dateOf = new Map(outings.map(o => [o.id, o.date]))
  for (const m of matches) days.get(dateOf.get(m.event_id) ?? '')?.matches.push(m)
  return [...days.values()].sort((x, y) => y.date.localeCompare(x.date))
}

export const placeOf = (day: Day): string => day.venues.map(v => v.name).join('、') || '没记球馆'
