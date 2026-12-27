'use client'

import { useState } from 'react'
import EditForm, { labelClass } from './EditForm'
import { fieldClass } from './ui'
import { api } from '@/lib/client'
import type { Venue } from '@/lib/badminton/queries'

export default function VenueEditForm({ venue }: { venue: Venue }) {
  const [name, setName] = useState(venue.name)
  const [address, setAddress] = useState(venue.address ?? '')
  return (
    <EditForm doneHref={`/badminton/venues/${venue.id}`} onSave={() => api('PUT', `/api/badminton/venues/${venue.id}`, { name, address: address || null })}>
      <label className={labelClass}>球馆名称<input type="text" required value={name} onChange={e => setName(e.target.value)} className={`${fieldClass} mt-1.5`} /></label>
      <label className={labelClass}>位置（可不填）<input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="例如 徐汇区" className={`${fieldClass} mt-1.5`} /></label>
    </EditForm>
  )
}
