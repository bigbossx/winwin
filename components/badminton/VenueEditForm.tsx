'use client'

import { useState } from 'react'
import EditForm from './EditForm'
import VenueFields from './VenueFields'
import { api } from '@/lib/client'
import type { Venue } from '@/lib/badminton/queries'
import type { VenueInput } from '@/lib/badminton/venue'

export default function VenueEditForm({ venue: { id, ...initial } }: { venue: Venue }) {
  const [venue, setVenue] = useState<VenueInput>(initial)
  return (
    <EditForm doneHref={`/badminton/venues/${id}`} onSave={() => api('PUT', `/api/badminton/venues/${id}`, venue)}>
      <VenueFields value={venue} onChange={setVenue} editing />
    </EditForm>
  )
}
