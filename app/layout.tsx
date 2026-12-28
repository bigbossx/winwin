import type { Metadata } from 'next'
import './globals.css'
import './fonts/poker.css'
import Nav from '@/components/Nav'
import { currentSpace } from '@/lib/spaces'

export const metadata: Metadata = {
  title: 'ChipIndex',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const space = await currentSpace()
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-bg font-mono">
        {space?.kind === 'poker' && <Nav />}
        {/* Badminton pages lay themselves out, edge to edge. */}
        <main className={space?.kind === 'badminton' ? undefined : 'max-w-4xl mx-auto px-6 py-8'}>{children}</main>
      </body>
    </html>
  )
}
