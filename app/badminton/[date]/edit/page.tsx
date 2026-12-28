import { notFound } from 'next/navigation'
import OutingEditForm from '@/components/badminton/OutingEditForm'
import { PageHeader, wrap } from '@/components/badminton/ui'
import { formatDay, isDate } from '@/lib/badminton/day'
import { getOutings, getVenues } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!isDate(date)) notFound()
  const [outings, venues] = await Promise.all([getOutings(date), getVenues()])
  if (!outings.length) notFound()
  return (
    <>
      <PageHeader back={{ href: `/badminton/${date}`, label: formatDay(date) }} title="改日期或球馆" />
      {/* Usually one; a day at two venues has a form for each. */}
      {outings.map(outing => (
        <section key={outing.id}>
          {outings.length > 1 && <h2 className={`${wrap} pt-6 -mb-3 text-xl font-black`}>在{outing.venue?.name ?? '没记球馆的地方'}打的</h2>}
          <OutingEditForm outing={outing} venues={venues} />
        </section>
      ))}
    </>
  )
}
