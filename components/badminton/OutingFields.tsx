import { fieldClass } from './ui'
import { NEW_VENUE, type OutingDraft } from '@/lib/badminton/outing'
import type { Venue } from '@/lib/badminton/queries'

// Date + "where we played", shared by recording and editing.
export default function OutingFields({ value, venues, onChange }: {
  value: OutingDraft
  venues: Venue[]
  onChange: (patch: Partial<OutingDraft>) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <input type="date" aria-label="日期" required value={value.date} onChange={e => onChange({ date: e.target.value })} className={`${fieldClass} min-w-0`} />
      <select aria-label="在哪打的" value={value.venueId} onChange={e => onChange({ venueId: e.target.value })} className={`${fieldClass} min-w-0`}>
        <option value="">在哪打的？</option>
        {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
        <option value={NEW_VENUE}>+ 新球馆</option>
      </select>
      {value.venueId === NEW_VENUE && (
        <input type="text" aria-label="新球馆名称" placeholder="球馆名称" value={value.newVenue} onChange={e => onChange({ newVenue: e.target.value })} className={`${fieldClass} col-span-2`} />
      )}
    </div>
  )
}
