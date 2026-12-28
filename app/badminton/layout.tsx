import { Suspense } from 'react'
import type { Metadata } from 'next'
import '../fonts/badminton.css'
import Loading from './loading'
import { PickedProvider } from '@/components/badminton/Avatar'
import BadmintonNav from '@/components/badminton/Nav'
import { getPlayers } from '@/lib/badminton/queries'

export const metadata: Metadata = { title: '羽毛球' }

async function Characters({ children }: { children: React.ReactNode }) {
  const picked = Object.fromEntries((await getPlayers()).map(p => [p.id, p.avatar ?? null]))
  return <PickedProvider value={picked}>{children}</PickedProvider>
}

export default function BadmintonLayout({ children }: { children: React.ReactNode }) {
  return (
    // The space below keeps the phone's tab bar off the content.
    <div className="badminton min-h-dvh pb-32 lg:pb-16">
      <BadmintonNav />
      {/* Waits in here: a layout that waits itself shows the poker loading screen. */}
      <Suspense fallback={<Loading />}><Characters>{children}</Characters></Suspense>
    </div>
  )
}
