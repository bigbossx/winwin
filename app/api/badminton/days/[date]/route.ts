import { withAuth } from '@/lib/http'
import { deleteDay } from '@/lib/badminton/mutations'

type Ctx = { params: Promise<{ date: string }> }

export const DELETE = withAuth(async (_req, { params }: Ctx) => {
  const { date } = await params
  await deleteDay(date)
  return new Response(null, { status: 204 })
}, 'badminton')
