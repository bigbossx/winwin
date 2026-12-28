import { ApiError } from '@/lib/http'
import { MAP_LABELS as LABELS, toPlaces, type Place } from './venue'

const SPORTS = '080000' // Amap's category for sports and leisure

// Server only: the key must not reach the browser.
export async function searchPlaces(keywords: string): Promise<Place[]> {
  const key = process.env.AMAP_KEY
  if (!key) throw new ApiError(503, '还没有配置高德 Key')
  const params = new URLSearchParams({ key, keywords: keywords.slice(0, 80), types: SPORTS, show_fields: 'photos', page_size: '10' })
  if (process.env.AMAP_CITY) params.set('region', process.env.AMAP_CITY) // ranks this city first
  const res = await fetch(`https://restapi.amap.com/v5/place/text?${params}`, { signal: AbortSignal.timeout(5000) })
    .catch(() => { throw new ApiError(502, '高德没有响应') })
  const body = await res.json().catch(() => ({}))
  if (body.status !== '1') throw new ApiError(502, `高德搜索失败：${body.info ?? res.status}`)
  return toPlaces(body.pois ?? [])
}

// A map picture with a numbered pin per location; one pin gets street level.
export async function mapPicture(locations: string[]): Promise<ArrayBuffer> {
  const key = process.env.AMAP_KEY
  if (!key) throw new ApiError(503, '还没有配置高德 Key')
  const pins = locations.length > 1 ? locations.map((at, i) => `mid,0xFF6A3D,${LABELS[i]}:${at}`) : [`large,0xFF6A3D,:${locations[0]}`]
  const params = new URLSearchParams({ key, size: '1000*420', scale: '2', markers: pins.join('|') })
  if (locations.length === 1) { params.set('location', locations[0]); params.set('zoom', '15') }
  const res = await fetch(`https://restapi.amap.com/v3/staticmap?${params}`, { signal: AbortSignal.timeout(8000) })
    .catch(() => { throw new ApiError(502, '高德没有响应') })
  // Errors come as JSON with status 200.
  if (!res.headers.get('content-type')?.startsWith('image/')) throw new ApiError(502, `高德地图失败：${(await res.json().catch(() => ({}))).info ?? res.status}`)
  return res.arrayBuffer()
}
