import { withAuth } from '@/lib/http'
import { updateVenue, deleteVenue } from '@/lib/badminton/mutations'
import type { VenueInput } from '@/lib/badminton/venue'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  await updateVenue(id, await req.json() as VenueInput)
  return new Response(null, { status: 204 })
}, 'badminton')

export const DELETE = withAuth(async (_req, { params }: Ctx) => {
  const { id } = await params
  await deleteVenue(id)
  return new Response(null, { status: 204 })
}, 'badminton')
