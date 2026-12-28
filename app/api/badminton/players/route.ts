import { withAuth } from '@/lib/http'
import { createPlayer } from '@/lib/badminton/mutations'

export const POST = withAuth(async (req) => {
  const { name, avatar } = await req.json() as { name: string; avatar?: unknown }
  return Response.json(await createPlayer(name, avatar), { status: 201 })
}, 'badminton')
