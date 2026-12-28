import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import OutingList from '@/components/badminton/OutingList'
import Standings from '@/components/badminton/Standings'
import { PageHeader, quietButton, Section, textLink } from '@/components/badminton/ui'
import VenuePhoto from '@/components/badminton/VenuePhoto'
import { computeStats } from '@/lib/badminton/stats'
import { getOutings, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function VenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const venue = (await getVenues()).find(v => v.id === id)
  if (!venue) notFound()
  const [allOutings, matches, players] = await Promise.all([getOutings(), getMatches({ venueId: id }), getPlayers()])
  const outings = allOutings.filter(o => o.venue?.id === id)

  return (
    <>
      <PageHeader back={{ href: '/badminton/venues', label: '球馆' }} title={venue.name} sub={venue.address ?? undefined}>
        {venue.meituan_url && <a href={venue.meituan_url} target="_blank" rel="noreferrer" className={textLink}>在美团看 →</a>}
      </PageHeader>
      <VenuePhoto url={venue.photo_url} className="w-full h-48" />
      <Section title="在这里的排行"><Standings stats={computeStats(players, matches)} /></Section>
      <Section title={`来过 ${outings.length} 场`}>
        <OutingList outings={outings} matches={matches} players={players} />
      </Section>
      <div className="px-5 pt-7 flex items-center justify-between">
        <Link href={`/badminton/venues/${id}/edit`} className={quietButton}>改球馆</Link>
        {/* A venue with outings can't be deleted: they would lose their place. */}
        {outings.length === 0 && <DeleteButton path={`/api/badminton/venues/${id}`} label="删除球馆" title="删除这个球馆？" doneHref="/badminton/venues" />}
      </div>
    </>
  )
}
