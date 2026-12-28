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
      {!venue.location && <p className="text-sm text-soft">在下面重新搜一下球馆并选中，就会有地图和导航</p>}
      <VenueFields value={venue} onChange={setVenue} editing />
    </EditForm>
  )
}
