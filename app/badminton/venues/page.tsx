import Link from 'next/link'
import { card, Empty, PageHeader, wrap } from '@/components/badminton/ui'
import VenueMap from '@/components/badminton/VenueMap'
import VenuePhoto from '@/components/badminton/VenuePhoto'
import { MAP_LABELS } from '@/lib/badminton/venue'
import { getOutings, getVenues } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function VenuesPage() {
  const [venues, outings] = await Promise.all([getVenues(), getOutings()])
  const rows = venues
    .map(venue => ({ venue, count: new Set(outings.filter(o => o.venue?.id === venue.id).map(o => o.date)).size }))
    .sort((a, b) => b.count - a.count)
  // The most visited ones that Amap knows; the pins carry their number.
  const mapped = rows.filter(r => r.venue.location).slice(0, MAP_LABELS.length).map(r => r.venue)

  return (
    <>
      <PageHeader title="打过的球馆" />
      {mapped.length > 1 && <div className={`${wrap} pt-6`}><VenueMap locations={mapped.map(v => v.location!)} label={`${mapped.length} 个球馆的位置`} /></div>}
      <div className={`${wrap} pt-6 grid gap-4 md:grid-cols-2 lg:gap-5`}>
        {rows.length === 0 && <Empty>记比赛时填上球馆，就会出现在这里</Empty>}
        {rows.map(({ venue, count }) => (
          <Link key={venue.id} href={`/badminton/venues/${venue.id}`} className={`${card} flex items-center justify-between gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgb(21_70_214/.35)]`}>
            <VenuePhoto url={venue.photo_url} className="size-16 rounded-xl" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-black break-words">{mapped.length > 1 && mapped.includes(venue) && <span className="poster mr-2 inline-flex size-6 items-center justify-center rounded-full bg-flame text-base leading-none">{MAP_LABELS[mapped.indexOf(venue)]}</span>}{venue.name}</span>
              {venue.address && <span className="block text-sm text-soft break-words">{venue.address}</span>}
            </span>
            <span className="shrink-0 text-cobalt"><span className="poster text-[40px] leading-none">{count}</span><span className="text-sm font-bold"> 天</span></span>
          </Link>
        ))}
      </div>
    </>
  )
}
