// What we store about a venue, and how a place found on Amap becomes one.

export interface VenueInput {
  name: string
  address: string | null
  photo_url: string | null
  location: string | null // "longitude,latitude", the way Amap writes it
}

export type Place = VenueInput & { id: string }

export const EMPTY_VENUE: VenueInput = { name: '', address: null, photo_url: null, location: null }

// Amap sends [] instead of leaving an empty field out.
const str = (value: unknown) => (typeof value === 'string' ? value : '')

// Within what a longitude and latitude can be, so it is safe in a URL.
export function isLocation(text: unknown): text is string {
  if (typeof text !== 'string' || !/^-?\d{1,3}(\.\d{1,10})?,-?\d{1,2}(\.\d{1,10})?$/.test(text)) return false
  const [lng, lat] = text.split(',').map(Number)
  return Math.abs(lng) <= 180 && Math.abs(lat) <= 90
}

// Amap's photos are 500 wide unless asked for the large one, 1200 wide.
export function largePhoto(url: string | null): string | null {
  return url && /^https:\/\/store\.is\.autonavi\.com\/showpic\/\w+$/.test(url) ? `${url}?type=pic` : url
}

// What the pins on a map of several venues are called. Amap allows one character.
export const MAP_LABELS = '123456789'

// Opens the Amap app on a phone, its website elsewhere. Without a location,
// Amap searches for the name.
export function amapLinks({ name, address, location }: VenueInput): { show: string; go: string | null } {
  const n = encodeURIComponent(name)
  if (!location) return { show: `https://uri.amap.com/search?keyword=${encodeURIComponent([name, address].filter(Boolean).join(' '))}&callnative=1`, go: null }
  return {
    show: `https://uri.amap.com/marker?position=${location}&name=${n}&callnative=1`,
    go: `https://uri.amap.com/navigation?to=${location},${n}&mode=car&callnative=1`,
  }
}

interface AmapPoi { id: string; name: string; address?: unknown; location?: unknown; adname?: unknown; photos?: { url?: unknown }[] }

export function toPlaces(pois: AmapPoi[]): Place[] {
  return pois.map(poi => ({
    id: poi.id,
    name: poi.name,
    address: str(poi.adname) + str(poi.address) || null,
    photo_url: str(poi.photos?.[0]?.url).replace(/^http:/, 'https:') || null, // our pages are https
    location: isLocation(poi.location) ? poi.location : null,
  }))
}
