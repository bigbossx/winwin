import Link from 'next/link'
import { PageHeader, Empty } from '@/components/badminton/ui'
import VenuePhoto from '@/components/badminton/VenuePhoto'
import { getOutings, getVenues } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function VenuesPage() {
  const [venues, outings] = await Promise.all([getVenues(), getOutings()])
  const rows = venues
    .map(venue => ({ venue, count: outings.filter(o => o.venue?.id === venue.id).length }))
    .sort((a, b) => b.count - a.count)

  return (
    <>
      <PageHeader title="打过的球馆" />
      <div className="px-5 pt-4 flex flex-col">
        {rows.length === 0 && <Empty>记比赛时填上球馆，就会出现在这里</Empty>}
        {rows.map(({ venue, count }) => (
          <Link key={venue.id} href={`/badminton/venues/${venue.id}`} className="flex items-center justify-between gap-3 border-t-2 border-line py-3">
            <VenuePhoto url={venue.photo_url} className="size-14" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold break-words">{venue.name}</span>
              {venue.address && <span className="block text-sm text-soft break-words">{venue.address}</span>}
            </span>
            <span className="shrink-0"><span className="poster text-[40px] leading-none">{count}</span><span className="text-sm text-soft"> 场</span></span>
          </Link>
        ))}
      </div>
    </>
  )
}
