// Who stands where while a game is being entered, as pure functions.
import type { MatchInput } from './match'

export type Side = 'a' | 'b'
export type Court = Record<Side, (string | null)[]> // null = empty spot
export type Scores = Record<Side, number>

export const emptyCourt: Court = { a: [null, null], b: [null, null] }

export const otherSide = (side: Side): Side => (side === 'a' ? 'b' : 'a')
export const onCourt = (court: Court): (string | null)[] => [...court.a, ...court.b]
export const isFull = (court: Court): boolean => onCourt(court).every(Boolean)

export function courtOf(m: MatchInput): Court {
  return { a: m.a2 ? [m.a1, m.a2] : [m.a1], b: m.b2 ? [m.b1, m.b2] : [m.b1] }
}

export function matchOf(court: Court, scores: Scores): MatchInput {
  return {
    a1: court.a[0] ?? '', a2: court.a[1] ?? null, b1: court.b[0] ?? '', b2: court.b[1] ?? null,
    score_a: scores.a, score_b: scores.b,
  }
}

// Puts two people in each other's place; either may be off court.
export function swap(court: Court, x: string, y: string): Court {
  const change = (id: string | null) => (id === x ? y : id === y ? x : id)
  return { a: court.a.map(change), b: court.b.map(change) }
}

// Puts someone on a given spot; whoever stood there takes their old place.
export function place(court: Court, id: string, side: Side, i: number): Court {
  const there = court[side][i]
  const change = (x: string | null) => (x === id ? there : x)
  const next = { a: court.a.map(change), b: court.b.map(change) }
  next[side][i] = id
  return next
}

// Leaves the spots of these people empty.
export function leave(court: Court, ids: string[]): Court {
  const change = (id: string | null) => (id && ids.includes(id) ? null : id)
  return { a: court.a.map(change), b: court.b.map(change) }
}

// Sends someone to the first empty spot, near side first; no change when
// there is none or they are already playing.
export function enter(court: Court, id: string): Court {
  if (isFull(court) || onCourt(court).includes(id)) return court
  const side = court.a.includes(null) ? 'a' : 'b'
  const spot = court[side].indexOf(null)
  return { ...court, [side]: court[side].map((x, i) => (i === spot ? id : x)) }
}

// Doubles to singles keeps the first player of each side.
export function toggleSize(court: Court): Court {
  const change = (side: (string | null)[]) => (side.length === 1 ? [...side, null] : side.slice(0, 1))
  return { a: change(court.a), b: change(court.b) }
}
