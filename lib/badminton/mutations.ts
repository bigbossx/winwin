import { db } from '@/lib/db'
import { ApiError } from '@/lib/http'
import { requireSpace } from '@/lib/spaces'
import type { Player } from '@/types'
import { playerIds, validateMatch, type MatchInput } from './match'
import type { Venue } from './queries'
import type { VenueInput } from './venue'

// All badminton writes. Input is validated here, not in the API routes.

const now = () => new Date().toISOString()

// `duplicate` is the message for breaking a unique name.
function ensure(error: { code?: string; message: string } | null, duplicate?: string): void {
  if (duplicate && error?.code === '23505') throw new ApiError(409, duplicate)
  if (error) throw new ApiError(500, error.message)
}

const NOT_FOUND = {
  badminton_player: '球友不存在',
  badminton_venue: '球馆不存在',
  badminton_event: '球局不存在',
}

// Call FIRST in every write by id: the row must belong to the signed-in space.
async function requireOwn(table: keyof typeof NOT_FOUND, id: string): Promise<void> {
  const space = await requireSpace('badminton')
  const { data } = await db.from(table).select('id').eq('id', id).eq('space', space).is('deleted_at', null).single()
  if (!data) throw new ApiError(404, NOT_FOUND[table])
}

export interface OutingInput {
  date: string
  venue_id: string | null
}

// Matches have no space of their own; it comes from their outing.
async function requireOwnMatch(id: string): Promise<void> {
  const space = await requireSpace('badminton')
  const { data } = await db.from('badminton_match').select('id, badminton_event!inner(space)')
    .eq('id', id).is('deleted_at', null).eq('badminton_event.space', space).is('badminton_event.deleted_at', null).single()
  if (!data) throw new ApiError(404, '比赛不存在')
}

function cleanMatch(input: MatchInput): MatchInput {
  const match: MatchInput = {
    a1: input.a1, a2: input.a2 || null, b1: input.b1, b2: input.b2 || null,
    score_a: input.score_a, score_b: input.score_b,
  }
  const invalid = validateMatch(match)
  if (invalid) throw new ApiError(400, invalid)
  return match
}

async function cleanOuting(input: OutingInput): Promise<OutingInput> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? '')) throw new ApiError(400, '请选择日期')
  if (input.venue_id) await requireOwn('badminton_venue', input.venue_id)
  return { date: input.date, venue_id: input.venue_id || null }
}

// A day at a venue is one outing; the first match recorded for it creates it.
async function findOrCreateOuting(input: OutingInput): Promise<string> {
  const space = await requireSpace('badminton')
  const outing = await cleanOuting(input)
  let query = db.from('badminton_event').select('id').eq('space', space).eq('date', outing.date).is('deleted_at', null)
  query = outing.venue_id ? query.eq('venue_id', outing.venue_id) : query.is('venue_id', null)
  const { data: found, error: findError } = await query.order('created_at').limit(1)
  ensure(findError)
  if (found?.[0]) return found[0].id
  const { data, error } = await db.from('badminton_event').insert({ space, ...outing }).select('id').single()
  ensure(error)
  return data!.id
}

// Player ids come from the browser: only accept this space's own players.
async function requireOwnPlayers(match: MatchInput): Promise<void> {
  const space = await requireSpace('badminton')
  const ids = playerIds(match)
  const { data, error } = await db.from('badminton_player').select('id').eq('space', space).is('deleted_at', null).in('id', ids)
  ensure(error)
  if (data?.length !== ids.length) throw new ApiError(400, '球友不存在')
}

function cleanPlayerName(name: string): string {
  const trimmed = name?.trim()
  if (!trimmed) throw new ApiError(400, '请填写名字')
  return trimmed
}

export async function createPlayer(name: string): Promise<Player> {
  const space = await requireSpace('badminton')
  const cleanName = cleanPlayerName(name)
  const { data, error } = await db.from('badminton_player').insert({ space, name: cleanName }).select('id, name, created_at').single()
  ensure(error, '已经有这个球友了')
  return data as Player
}

export async function renamePlayer(id: string, name: string): Promise<void> {
  await requireOwn('badminton_player', id)
  const { error } = await db.from('badminton_player').update({ name: cleanPlayerName(name), updated_at: now() }).eq('id', id)
  ensure(error, '已经有这个球友了')
}

export async function deletePlayer(id: string): Promise<void> {
  await requireOwn('badminton_player', id)
  const { data: matches, error: mErr } = await db.from('badminton_match').select('id, badminton_event!inner(id)')
    .or(`a1.eq.${id},a2.eq.${id},b1.eq.${id},b2.eq.${id}`).is('deleted_at', null).is('badminton_event.deleted_at', null).limit(1)
  ensure(mErr)
  if (matches?.length) throw new ApiError(409, '有比赛记录，不能删除')
  const { error } = await db.from('badminton_player').update({ deleted_at: now() }).eq('id', id)
  ensure(error)
}

export async function recordMatch(outing: OutingInput, input: MatchInput): Promise<{ id: string; event_id: string }> {
  const match = cleanMatch(input) // before creating an outing for it
  await requireOwnPlayers(match)
  const event_id = await findOrCreateOuting(outing)
  const { data, error } = await db.from('badminton_match').insert({ event_id, ...match }).select('id').single()
  ensure(error)
  return { id: data!.id, event_id }
}

export async function updateMatch(id: string, input: MatchInput): Promise<void> {
  await requireOwnMatch(id)
  const match = cleanMatch(input)
  await requireOwnPlayers(match)
  const { error } = await db.from('badminton_match').update(match).eq('id', id)
  ensure(error)
}

// Kept apart from updateMatch, so correcting a score leaves the note alone.
export async function noteMatch(id: string, text: string): Promise<string | null> {
  await requireOwnMatch(id)
  const note = text?.trim().slice(0, 200) || null
  const { error } = await db.from('badminton_match').update({ note }).eq('id', id)
  ensure(error)
  return note
}

export async function deleteMatch(id: string): Promise<void> {
  await requireOwnMatch(id)
  const { error } = await db.from('badminton_match').update({ deleted_at: now() }).eq('id', id)
  ensure(error)
}

export async function updateOuting(id: string, input: OutingInput): Promise<void> {
  await requireOwn('badminton_event', id)
  const { error } = await db.from('badminton_event').update({ ...await cleanOuting(input), updated_at: now() }).eq('id', id)
  ensure(error)
}

export async function deleteOuting(id: string): Promise<void> {
  await requireOwn('badminton_event', id)
  const { error } = await db.from('badminton_event').update({ deleted_at: now() }).eq('id', id)
  ensure(error)
}

function cleanVenue(input: VenueInput): VenueInput {
  const name = input.name?.trim()
  if (!name) throw new ApiError(400, '请填写球馆名称')
  const photo_url = input.photo_url?.startsWith('https://') ? input.photo_url : null
  return { name, address: input.address?.trim() || null, photo_url }
}

export async function createVenue(input: VenueInput): Promise<Venue> {
  const space = await requireSpace('badminton')
  const venue = cleanVenue(input)
  const { data, error } = await db.from('badminton_venue').insert({ space, ...venue }).select('id').single()
  ensure(error, '已经有同名的球馆了')
  return { id: data!.id, ...venue }
}

export async function updateVenue(id: string, input: VenueInput): Promise<void> {
  await requireOwn('badminton_venue', id)
  const { error } = await db.from('badminton_venue').update({ ...cleanVenue(input), updated_at: now() }).eq('id', id)
  ensure(error, '已经有同名的球馆了')
}

export async function deleteVenue(id: string): Promise<void> {
  await requireOwn('badminton_venue', id)
  const { data: outings, error: oErr } = await db.from('badminton_event').select('id').eq('venue_id', id).is('deleted_at', null).limit(1)
  ensure(oErr)
  if (outings?.length) throw new ApiError(409, '有球局用了这个球馆，不能删除')
  const { error } = await db.from('badminton_venue').update({ deleted_at: now() }).eq('id', id)
  ensure(error)
}
