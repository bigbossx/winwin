import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import DayList from '@/components/badminton/DayList'
import Standings from '@/components/badminton/Standings'
import { Empty, PageHeader, primaryButton, quietButton, Section, wrap } from '@/components/badminton/ui'
import VenueMap from '@/components/badminton/VenueMap'
import { groupDays } from '@/lib/badminton/days'
import { computeStats } from '@/lib/badminton/stats'
import { amapLinks, largePhoto } from '@/lib/badminton/venue'
import { getOutings, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function VenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const venue = (await getVenues()).find(v => v.id === id)
  if (!venue) notFound()
  const links = amapLinks(venue)
  const [allOutings, matches, players] = await Promise.all([getOutings(), getMatches({ venueId: id }), getPlayers()])
  const days = groupDays(allOutings.filter(o => o.venue?.id === id), matches)

  return (
    <>
      <PageHeader back={{ href: '/badminton/venues', label: '球馆' }} title={venue.name} sub={venue.address ?? undefined} photo={largePhoto(venue.photo_url)}>
        <a href={links.go ?? links.show} target="_blank" rel="noreferrer" className={primaryButton}>{links.go ? '导航过去' : '在高德里找'}</a>
      </PageHeader>
      <div className={`${wrap} pt-5 flex flex-col gap-6`}>
      {venue.location && <VenueMap locations={[venue.location]} href={links.show} label={`在高德地图里看${venue.name}`} />}
      <Section title={`来过 ${days.length} 天`}>
        {days.length ? <DayList days={days} players={players} /> : <Empty>还没在这里打过</Empty>}
      </Section>
      {days.length > 0 && <Section title="在这里的排行"><Standings stats={computeStats(players, matches)} /></Section>}
      <div className="flex items-center justify-between">
        <Link href={`/badminton/venues/${id}/edit`} className={quietButton}>改球馆</Link>
        {/* A venue with days can't be deleted: they would lose their place. */}
        {days.length === 0 && <DeleteButton path={`/api/badminton/venues/${id}`} label="删除球馆" title="删除这个球馆？" doneHref="/badminton/venues" />}
      </div>
      </div>
    </>
  )
}
