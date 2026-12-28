import { withAuth } from '@/lib/http'
import { noteMatch } from '@/lib/badminton/mutations'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  const { note } = await req.json() as { note: string }
  return Response.json({ note: await noteMatch(id, note) })
}, 'badminton')
