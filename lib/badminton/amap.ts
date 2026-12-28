import { ApiError } from '@/lib/http'
import { toPlaces, type Place } from './venue'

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
