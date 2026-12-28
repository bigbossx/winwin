'use client'

import { useEffect, useRef, useState } from 'react'

// A picture of a map; disappears when Amap can't deliver one.
export default function VenueMap({ locations, label, href }: { locations: string[]; label: string; href?: string }) {
  const [failed, setFailed] = useState(false)
  const img = useRef<HTMLImageElement>(null)
  // It may have failed before this code was there to hear about it.
  useEffect(() => { if (img.current?.complete && !img.current.naturalWidth) setFailed(true) }, [])
  if (failed) return null
  const src = `/api/badminton/map?${locations.map(at => `at=${at}`).join('&')}`
  // eslint-disable-next-line @next/next/no-img-element
  const picture = <img ref={img} src={src} alt={label} onError={() => setFailed(true)} className="block w-full h-56 lg:h-80 object-cover rounded-2xl bg-line" />
  return href ? <a href={href} target="_blank" rel="noreferrer" className="block">{picture}</a> : picture
}
