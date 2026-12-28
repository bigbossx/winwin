'use client'

import { useState } from 'react'
import { api } from '@/lib/client'
import type { OutingInput } from '@/lib/badminton/mutations'
import type { Venue } from '@/lib/badminton/queries'
import { NEW_VENUE, type OutingDraft } from '@/lib/badminton/outing'
import { EMPTY_VENUE } from '@/lib/badminton/venue'

// The date and venue being filled in, including a venue that doesn't exist yet.
export function useOuting(initial: OutingDraft, initialVenues: Venue[]) {
  const [draft, setDraft] = useState(initial)
  const [venues, setVenues] = useState(initialVenues)
  const change = (patch: Partial<OutingDraft>) => setDraft(d => ({ ...d, ...patch }))

  // What to send to the server; creates the new venue first when one was typed.
  async function resolve(): Promise<OutingInput> {
    if (draft.venueId !== NEW_VENUE) return { date: draft.date, venue_id: draft.venueId || null }
    if (!draft.newVenue.name.trim()) throw new Error('先填球馆名称')
    const venue = await api<Venue>('POST', '/api/badminton/venues', draft.newVenue)
    // Select it now, so a retry after a failed save doesn't create it twice.
    setVenues(vs => [...vs, venue])
    change({ venueId: venue.id, newVenue: EMPTY_VENUE })
    return { date: draft.date, venue_id: venue.id }
  }

  return { draft, venues, change, resolve }
}
