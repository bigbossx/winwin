import { withAuth } from '@/lib/http'
import { deletePlayer, renamePlayer } from '@/lib/badminton/mutations'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  const { name } = await req.json() as { name: string }
  await renamePlayer(id, name)
  return new Response(null, { status: 204 })
}, 'badminton')

export const DELETE = withAuth(async (_req, { params }: Ctx) => {
  const { id } = await params
  await deletePlayer(id)
  return new Response(null, { status: 204 })
}, 'badminton')
