import type { Metadata } from 'next'
import './globals.css'
import Nav from '@/components/Nav'
import BadmintonNav from '@/components/badminton/Nav'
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-bg font-mono">
        {space?.kind === 'poker' && <Nav />}
        {space?.kind === 'badminton' && <BadmintonNav />}
        <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  )
}
