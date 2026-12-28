// What we store about a venue, and how a place found on Amap becomes one.

export interface VenueInput {
  name: string
  address: string | null
  photo_url: string | null
  meituan_url: string | null
}

export type Place = Pick<VenueInput, 'name' | 'address' | 'photo_url'> & { id: string }

export const EMPTY_VENUE: VenueInput = { name: '', address: null, photo_url: null, meituan_url: null }

// Meituan's share button copies a sentence with the link somewhere inside it.
export const findLink = (text: string): string | null => text.match(/https?:\/\/[\w\-.~:/?#@!$&*+,;=%]+/)?.[0] ?? null

// Amap sends [] instead of leaving an empty field out.
const str = (value: unknown) => (typeof value === 'string' ? value : '')

interface AmapPoi { id: string; name: string; address?: unknown; adname?: unknown; photos?: { url?: unknown }[] }

export function toPlaces(pois: AmapPoi[]): Place[] {
  return pois.map(poi => ({
    id: poi.id,
    name: poi.name,
    address: str(poi.adname) + str(poi.address) || null,
    photo_url: str(poi.photos?.[0]?.url).replace(/^http:/, 'https:') || null, // our pages are https
  }))
}
