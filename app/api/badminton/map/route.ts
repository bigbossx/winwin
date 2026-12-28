import { mapPicture } from '@/lib/badminton/amap'
import { isLocation, MAP_LABELS } from '@/lib/badminton/venue'
import { ApiError, withAuth } from '@/lib/http'

// ?at=121.43,31.19&at=... Goes through here to keep the Amap key on the server.
export const GET = withAuth(async (req) => {
  const at = new URL(req.url).searchParams.getAll('at')
  if (!at.length || at.length > MAP_LABELS.length || !at.every(isLocation)) throw new ApiError(400, '位置不对')
  return new Response(await mapPicture(at), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=604800' } })
}, 'badminton')
