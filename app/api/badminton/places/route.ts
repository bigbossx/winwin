import { withAuth } from '@/lib/http'
import { searchPlaces } from '@/lib/badminton/amap'

export const GET = withAuth(async (req) => {
  const q = new URL(req.url).searchParams.get('q')?.trim()
  return Response.json(q ? await searchPlaces(q) : [])
}, 'badminton')
