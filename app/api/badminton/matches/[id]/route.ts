import { withAuth } from '@/lib/http'
import { updateMatch, deleteMatch } from '@/lib/badminton/mutations'
import type { MatchInput } from '@/lib/badminton/match'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  await updateMatch(id, await req.json() as MatchInput)
  return new Response(null, { status: 204 })
}, 'badminton')

export const DELETE = withAuth(async (_req, { params }: Ctx) => {
  const { id } = await params
  await deleteMatch(id)
  return new Response(null, { status: 204 })
}, 'badminton')
