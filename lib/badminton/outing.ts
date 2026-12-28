// The date and venue of an outing while they are being filled in.
import type { Venue } from './queries'
import { EMPTY_VENUE, type VenueInput } from './venue'

export const NEW_VENUE = '__new__'

export interface OutingDraft {
  date: string
  venueId: string // '' = not set, NEW_VENUE = use newVenue
  newVenue: VenueInput
}

export const draftOf = (date: string, venue: Venue | null | undefined): OutingDraft => ({ date, venueId: venue?.id ?? '', newVenue: EMPTY_VENUE })
