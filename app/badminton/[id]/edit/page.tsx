import { notFound } from 'next/navigation'
import OutingEditForm from '@/components/badminton/OutingEditForm'
import { PageHeader } from '@/components/badminton/ui'
import { getOuting, getVenues } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditOutingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [outing, venues] = await Promise.all([getOuting(id), getVenues()])
  if (!outing) notFound()
  return (
    <>
      <PageHeader back={{ href: `/badminton/${id}`, label: '这场球局' }} title="改日期或球馆" />
      <OutingEditForm outing={outing} venues={venues} />
    </>
  )
}
