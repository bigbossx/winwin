import { withAuth } from '@/lib/http'
import { recordMatch, type OutingInput } from '@/lib/badminton/mutations'
import type { MatchInput } from '@/lib/badminton/match'

export const POST = withAuth(async (req) => {
  const { date, venue_id, ...match } = await req.json() as OutingInput & MatchInput
  return Response.json(await recordMatch({ date, venue_id }, match), { status: 201 })
}, 'badminton')
