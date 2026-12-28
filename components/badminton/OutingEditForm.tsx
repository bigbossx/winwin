'use client'

import EditForm from './EditForm'
import OutingFields from './OutingFields'
import { useOuting } from './useOuting'
import { api } from '@/lib/client'
import { draftOf } from '@/lib/badminton/outing'
import type { Outing, Venue } from '@/lib/badminton/queries'

export default function OutingEditForm({ outing, venues: initialVenues }: { outing: Outing; venues: Venue[] }) {
  const { draft, venues, change, resolve } = useOuting(draftOf(outing.date, outing.venue), initialVenues)
  return (
    <EditForm doneHref={`/badminton/${draft.date}`} onSave={async () => api('PUT', `/api/badminton/events/${outing.id}`, await resolve())}>
      <OutingFields value={draft} venues={venues} onChange={change} />
    </EditForm>
  )
}
