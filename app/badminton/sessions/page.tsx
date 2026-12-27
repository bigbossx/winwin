import OutingList from '@/components/badminton/OutingList'
import { Empty, PageHeader } from '@/components/badminton/ui'
import { getOutings, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function BadmintonSessionsPage() {
  const [outings, matches, players] = await Promise.all([getOutings(), getMatches(), getPlayers()])
  return (
    <>
      <PageHeader title={`打过 ${outings.length} 场`} sub={`一共 ${matches.length} 局`} />
      <div className="px-5 pt-5">
        {outings.length === 0 && <Empty>打完球来记第一局，这里就有了</Empty>}
        <OutingList outings={outings} matches={matches} players={players} />
      </div>
    </>
  )
}
