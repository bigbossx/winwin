import { notFound } from 'next/navigation'
import PlayerEditForm from '@/components/badminton/PlayerEditForm'
import { PageHeader } from '@/components/badminton/ui'
import { getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const player = (await getPlayers()).find(p => p.id === id)
  if (!player) notFound()
  return (
    <>
      <PageHeader back={{ href: `/badminton/players/${id}`, label: player.name }} title="改名字" />
      <PlayerEditForm player={player} />
    </>
  )
}
