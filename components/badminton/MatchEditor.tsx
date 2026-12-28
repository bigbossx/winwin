'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { SavedMatch } from './MatchList'
import TeamPicker from './TeamPicker'
import { ErrorText } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { courtOf, enter } from '@/lib/badminton/court'
import type { MatchInput } from '@/lib/badminton/match'
import { addMissing } from '@/lib/badminton/names'
import type { Player } from '@/lib/badminton/player'

// The recording screen again, for correcting one match.
export default function MatchEditor({ players: initialPlayers, match }: { players: Player[]; match: SavedMatch & { date: string } }) {
  const router = useRouter()
  const [players, setPlayers] = useState(initialPlayers)
  const [court, setCourt] = useState(courtOf(match))
  const { error, run } = useSave()

  function addPlayers(added: Player[]) {
    setPlayers(ps => addMissing(ps, added))
    setCourt(c => added.map(p => p.id).reduce(enter, c))
  }

  async function save(input: MatchInput) {
    const ok = await run(() => api('PUT', `/api/badminton/matches/${match.id}`, input))
    if (ok) {
      router.push(`/badminton/${match.date}`)
      router.refresh()
    }
    return ok
  }

  return (
    <>
      <TeamPicker players={players} onPlayersAdded={addPlayers} court={court} onCourtChange={setCourt} onScore={save}
        editing={{ a: match.score_a, b: match.score_b }} />
      <ErrorText className="mt-4">{error}</ErrorText>
    </>
  )
}
