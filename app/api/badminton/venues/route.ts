import { withAuth } from '@/lib/http'
import { createVenue, type VenueInput } from '@/lib/badminton/mutations'

export const POST = withAuth(async (req) => {
  return Response.json(await createVenue(await req.json() as VenueInput), { status: 201 })
}, 'badminton')
