import { withAuth } from '@/lib/http'
import { updateOuting, deleteOuting, type OutingInput } from '@/lib/badminton/mutations'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  await updateOuting(id, await req.json() as OutingInput)
  return new Response(null, { status: 204 })
}, 'badminton')

export const DELETE = withAuth(async (_req, { params }: Ctx) => {
  const { id } = await params
  await deleteOuting(id)
  return new Response(null, { status: 204 })
}, 'badminton')
