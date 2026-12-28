'use client'

import { useState } from 'react'
import EditForm, { labelClass } from './EditForm'
import { fieldClass } from './ui'
import { api } from '@/lib/client'
import type { Player } from '@/lib/badminton/player'

export default function PlayerEditForm({ player }: { player: Player }) {
  const [name, setName] = useState(player.name)
  return (
    <EditForm doneHref={`/badminton/players/${player.id}`} onSave={() => api('PUT', `/api/badminton/players/${player.id}`, { name })}>
      <label className={labelClass}>名字<input type="text" required value={name} onChange={e => setName(e.target.value)} className={`${fieldClass} mt-1.5`} /></label>
    </EditForm>
  )
}
