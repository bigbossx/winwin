import { Suspense } from 'react'
import type { Metadata } from 'next'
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
    <>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet" />
      {/* The space below keeps the phone's tab bar off the content. */}
      <div className="badminton min-h-dvh pb-32 lg:pb-16">
        <BadmintonNav />
        {/* Waits in here: a layout that waits itself shows the poker loading screen. */}
        <Suspense fallback={<Loading />}><Characters>{children}</Characters></Suspense>
      </div>
    </>
  )
}
