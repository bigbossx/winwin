'use client'

import { useState } from 'react'
import { fieldClass } from './ui'
import { usePlaces } from './usePlaces'
import VenuePhoto from './VenuePhoto'
import type { Place, VenueInput } from '@/lib/badminton/venue'

// Type a name and pick the place from Amap; its address and photo come along.
// A name that isn't found is fine too. When editing, the address can be typed.
export default function VenueFields({ value, onChange, editing = false }: {
  value: VenueInput
  onChange: (value: VenueInput) => void
  editing?: boolean
}) {
  const [query, setQuery] = useState('')
  const [composing, setComposing] = useState(false) // half-typed pinyin is not worth a search
  const found = usePlaces(composing ? '' : query)

  function type(name: string) {
    // For a new venue, another name means another place.
    onChange(editing ? { ...value, name } : { name, address: null, photo_url: null, location: null })
    setQuery(name)
  }

  function pick({ name, address, photo_url, location }: Place) {
    onChange({ name, address, photo_url, location })
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <input type="text" aria-label="球馆名称" placeholder="搜球馆名称" autoComplete="off" value={value.name} onChange={e => type(e.target.value)}
          onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)} className={fieldClass} />
        {query && found && (
          <div className="mt-1 rounded-xl border-2 border-line bg-white max-h-80 overflow-y-auto">
            {found.places.map(place => (
              <button key={place.id} type="button" onClick={() => pick(place)} className="flex items-center gap-3 w-full p-2 text-left border-b border-line last:border-0 hover:bg-page">
                <VenuePhoto url={place.photo_url} className="size-14 rounded-lg" />
                <span className="min-w-0">
                  <span className="block font-bold break-words">{place.name}</span>
                  <span className="block text-sm text-soft break-words">{place.address}</span>
                </span>
              </button>
            ))}
            {!found.places.length && <p className="p-3 text-sm text-soft">{found.error || '没搜到'}，就用这个名字也行</p>}
          </div>
        )}
      </div>
      <VenuePhoto url={value.photo_url} className="w-full h-32 rounded-xl" />
      {editing
        ? <input type="text" aria-label="球馆地址" placeholder="地址（可不填）" value={value.address ?? ''} onChange={e => onChange({ ...value, address: e.target.value })} className={fieldClass} />
        : value.address && <p className="text-sm font-bold break-words">{value.address}</p>}
    </div>
  )
}
