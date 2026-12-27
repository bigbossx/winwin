import { notFound } from 'next/navigation'
import VenueEditForm from '@/components/badminton/VenueEditForm'
import { PageHeader } from '@/components/badminton/ui'
import { getVenues } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditVenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const venue = (await getVenues()).find(v => v.id === id)
  if (!venue) notFound()
  return (
    <>
      <PageHeader back={{ href: `/badminton/venues/${id}`, label: '球馆' }} title="改球馆" />
      <VenueEditForm venue={venue} />
    </>
  )
}
