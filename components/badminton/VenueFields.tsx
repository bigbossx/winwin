'use client'

import { useState } from 'react'
import { fieldClass } from './ui'
import { usePlaces } from './usePlaces'
import VenuePhoto from './VenuePhoto'
import type { Place, VenueInput } from '@/lib/badminton/venue'

// Type a name and pick the place from Amap, or fill everything in by hand.
export default function VenueFields({ value, onChange }: { value: VenueInput; onChange: (value: VenueInput) => void }) {
  const [query, setQuery] = useState('')
  const [composing, setComposing] = useState(false) // half-typed pinyin is not worth a search
  const found = usePlaces(composing ? '' : query)

  function pick({ name, address, photo_url }: Place) {
    onChange({ ...value, name, address, photo_url })
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <input type="text" aria-label="球馆名称" placeholder="搜球馆名称" autoComplete="off" value={value.name}
          onChange={e => { onChange({ ...value, name: e.target.value }); setQuery(e.target.value) }}
          onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
          className={fieldClass} />
        {query && found && (
          <div className="border-2 border-t-0 border-ink bg-white max-h-80 overflow-y-auto">
            {found.places.map(place => (
              <button key={place.id} type="button" onClick={() => pick(place)} className="flex items-center gap-3 w-full p-2 text-left border-b border-line">
                <VenuePhoto url={place.photo_url} className="size-14" />
                <span className="min-w-0">
                  <span className="block font-bold break-words">{place.name}</span>
                  <span className="block text-sm text-soft break-words">{place.address}</span>
                </span>
              </button>
            ))}
            {!found.places.length && <p className="p-3 text-sm text-soft">{found.error || '没搜到'}，可以直接手动填</p>}
          </div>
        )}
      </div>
      {value.photo_url && (
        <div className="relative">
          <VenuePhoto url={value.photo_url} className="w-full h-32" />
          <button type="button" onClick={() => onChange({ ...value, photo_url: null })} className="absolute top-0 right-0 min-h-11 px-3 bg-white text-sm font-bold">去掉图片</button>
        </div>
      )}
      <input type="text" aria-label="球馆地址" placeholder="地址（可不填）" value={value.address ?? ''} onChange={e => onChange({ ...value, address: e.target.value })} className={fieldClass} />
      <input type="text" aria-label="美团链接" placeholder="粘贴美团链接（可不填）" value={value.meituan_url ?? ''} onChange={e => onChange({ ...value, meituan_url: e.target.value })} className={fieldClass} />
    </div>
  )
}
