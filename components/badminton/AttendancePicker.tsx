import NewPlayerInput from './NewPlayerInput'
import type { Player } from '@/types'

// Tick who came, so only they are offered while recording.
export default function AttendancePicker({ players, ticked, onTick, onPlayersAdded }: {
  players: Player[]
  ticked: string[]
  onTick: (id: string) => void
  onPlayersAdded: (players: Player[]) => void
}) {
  return (
    <div className="flex flex-wrap gap-2 pb-4">
      {players.map(p => (
        <label key={p.id} className={`flex items-center min-h-11 px-4 border-2 border-ink text-base font-bold has-focus-visible:outline-4 ${ticked.includes(p.id) ? 'bg-ink text-white' : ''}`}>
          <input type="checkbox" checked={ticked.includes(p.id)} onChange={() => onTick(p.id)} className="sr-only" />
          {p.name}
        </label>
      ))}
      <NewPlayerInput players={players} onAdded={onPlayersAdded} />
    </div>
  )
}
