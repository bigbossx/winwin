import { fieldClass } from './ui'
import VenueFields from './VenueFields'
import { NEW_VENUE, type OutingDraft } from '@/lib/badminton/outing'
import type { Venue } from '@/lib/badminton/queries'

// Date + "where we played", shared by recording and editing.
export default function OutingFields({ value, venues, onChange }: {
  value: OutingDraft
  venues: Venue[]
  onChange: (patch: Partial<OutingDraft>) => void
}) {
  const choice = (id: string, label: string) => (
    <button key={id} type="button" aria-pressed={value.venueId === id} onClick={() => onChange({ venueId: value.venueId === id ? '' : id })}
      className={`min-h-11 px-4 rounded-full text-base font-bold transition ${value.venueId === id ? 'bg-cobalt text-white' : 'bg-page hover:bg-line'}`}>{label}</button>
  )
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="在哪打的" className="flex flex-wrap gap-2">
        {venues.map(v => choice(v.id, v.name))}
        {choice(NEW_VENUE, '+ 新球馆')}
      </div>
      {value.venueId === NEW_VENUE && <VenueFields value={value.newVenue} onChange={newVenue => onChange({ newVenue })} />}
      <input type="date" aria-label="日期" required value={value.date} onChange={e => { if (e.target.value) onChange({ date: e.target.value }) }} className={`${fieldClass} min-w-0`} />
    </div>
  )
}
