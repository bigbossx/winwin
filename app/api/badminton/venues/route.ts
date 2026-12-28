import { withAuth } from '@/lib/http'
import { createVenue } from '@/lib/badminton/mutations'
import type { VenueInput } from '@/lib/badminton/venue'

export const POST = withAuth(async (req) => {
  return Response.json(await createVenue(await req.json() as VenueInput), { status: 201 })
}, 'badminton')
