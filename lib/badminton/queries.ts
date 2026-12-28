import { cache } from 'react'
import { db } from '@/lib/db'
import { requireSpace } from '@/lib/spaces'
import type { Player } from '@/types'
import type { MatchResult } from './stats'
import type { VenueInput } from './venue'

// All reads for the badminton pages, always limited to the signed-in space.

export interface Venue extends VenueInput {
  id: string
}
// One trip to the courts: a date at a venue. Stored in badminton_event.
export interface Outing {
  id: string
  date: string
  venue: Venue | null
}
export interface Match extends MatchResult {
  id: string
  event_id: string
  note: string | null // a highlight someone wrote down
}

// Badminton keeps its own player list, per space, apart from the poker players.
export const getPlayers = cache(async (): Promise<Player[]> => {
  const space = await requireSpace('badminton')
  const { data, error } = await db.from('badminton_player').select('id, name, created_at').eq('space', space).is('deleted_at', null).order('name')
  if (error) throw new Error(error.message)
  return (data ?? []) as Player[]
})

const VENUE_COLS = 'id, name, address, photo_url'
const OUTING_COLS = `id, date, venue:badminton_venue(${VENUE_COLS})` as const

export async function getVenues(): Promise<Venue[]> {
  const space = await requireSpace('badminton')
  const { data, error } = await db.from('badminton_venue').select(VENUE_COLS).eq('space', space).is('deleted_at', null).order('name')
  if (error) throw new Error(error.message)
  return (data ?? []) as Venue[]
}

// Newest first.
export async function getOutings(): Promise<Outing[]> {
  const space = await requireSpace('badminton')
  const { data, error } = await db.from('badminton_event').select(OUTING_COLS).eq('space', space).is('deleted_at', null)
    .order('date', { ascending: false }).order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as Outing[]
}

export async function getOuting(id: string): Promise<Outing | null> {
  const space = await requireSpace('badminton')
  const { data } = await db.from('badminton_event').select(OUTING_COLS).eq('id', id).eq('space', space).is('deleted_at', null).single()
  return data as unknown as Outing | null
}

const MATCH_COLS = 'id, event_id, a1, a2, b1, b2, score_a, score_b, note, created_at, badminton_event!inner(date)'
type MatchRow = Omit<Match, 'date'> & { badminton_event: { date: string } }

const toMatch = ({ badminton_event, ...match }: MatchRow): Match => ({ ...match, date: badminton_event.date })

// Matches that still count: neither they nor their outing were deleted.
function selectMatches(space: string) {
  return db.from('badminton_match').select(MATCH_COLS)
    .is('deleted_at', null).eq('badminton_event.space', space).is('badminton_event.deleted_at', null)
}

export async function getMatch(id: string): Promise<Match | null> {
  const space = await requireSpace('badminton')
  const { data } = await selectMatches(space).eq('id', id).single()
  return data ? toMatch(data as unknown as MatchRow) : null
}

// Supabase caps a response at 1000 rows, which a regular group passes within
// a year or two, so page through instead of silently dropping matches.
const PAGE = 1000

export interface MatchFilter {
  outingId?: string
  venueId?: string
  playerId?: string // must be a known player's id: it goes into the filter text as is
}

// Newest first.
export async function getMatches({ outingId, venueId, playerId }: MatchFilter = {}): Promise<Match[]> {
  const space = await requireSpace('badminton')
  const all: Match[] = []
  for (let from = 0; ; from += PAGE) {
    let query = selectMatches(space)
    if (outingId) query = query.eq('event_id', outingId)
    if (venueId) query = query.eq('badminton_event.venue_id', venueId)
    if (playerId) query = query.or(`a1.eq.${playerId},a2.eq.${playerId},b1.eq.${playerId},b2.eq.${playerId}`)
    const { data, error } = await query.order('created_at', { ascending: false }).order('id').range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    const rows = (data ?? []) as unknown as MatchRow[]
    all.push(...rows.map(toMatch))
    if (rows.length < PAGE) return all
  }
}
