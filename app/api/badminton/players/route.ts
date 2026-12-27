import { withAuth } from '@/lib/http'
import { createPlayer } from '@/lib/badminton/mutations'

export const POST = withAuth(async (req) => {
  const { name } = await req.json() as { name: string }
  return Response.json(await createPlayer(name), { status: 201 })
}, 'badminton')
