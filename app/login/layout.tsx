import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'winwin' }

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className="-mx-6 -my-8">{children}</div>
}
