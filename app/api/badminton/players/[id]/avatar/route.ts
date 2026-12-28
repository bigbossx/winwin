import { withAuth } from '@/lib/http'
import { pickCharacter } from '@/lib/badminton/mutations'

type Ctx = { params: Promise<{ id: string }> }

export const PUT = withAuth(async (req, { params }: Ctx) => {
  const { id } = await params
  await pickCharacter(id, (await req.json()).avatar)
  return new Response(null, { status: 204 })
}, 'badminton')
