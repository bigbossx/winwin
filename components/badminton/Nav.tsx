'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import LogoutButton from './LogoutButton'
import { wrap } from './ui'

const LINKS = [
  { href: '/badminton', label: '战报', icon: 'M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4' },
  { href: '/badminton/players', label: '选手榜', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8l4 2.5v4L12 17l-4-3v-3.5z' },
  { href: '/badminton/venues', label: '球馆', icon: 'M12 21c4.5-4.6 7-8 7-11a7 7 0 0 0-14 0c0 3 2.5 6.4 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
]
const RECORD = '/badminton/record'

// Phones get a tab bar within reach of the thumb, bigger screens a top bar.
export default function BadmintonNav() {
  const pathname = usePathname()
  const isHere = (href: string) => (href === '/badminton' ? pathname === href || /^\/badminton\/\d/.test(pathname) : pathname.startsWith(href))
  const recording = pathname.endsWith('/record')
  return (
    <>
      <nav aria-label="羽毛球" className="hidden lg:block relative z-10 text-white">
        <div className={`${wrap} flex items-center gap-8 h-16`}>
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isHere(href) ? 'page' : undefined}
              className={`inline-flex items-center h-full text-base font-bold transition hover:text-white ${isHere(href) ? 'text-white shadow-[inset_0_-4px_0_var(--color-lemon)]' : 'text-haze'}`}>{label}</Link>
          ))}
          {!recording && <LogoutButton className="ml-auto -mr-4" />}
          {!recording && <Link href={RECORD} className="inline-flex items-center h-11 px-6 rounded-full bg-flame text-ink font-black transition hover:brightness-110">记一局</Link>}
        </div>
      </nav>
      {!recording && (
        <nav aria-label="羽毛球" className="lg:hidden fixed inset-x-0 bottom-0 z-20 bg-white border-t border-line pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto max-w-lg flex items-center px-3 h-18">
            {LINKS.map(({ href, label, icon }) => (
              <Link key={href} href={href} aria-current={isHere(href) ? 'page' : undefined}
                className={`flex-1 h-full flex flex-col items-center justify-center gap-0.5 text-xs font-bold ${isHere(href) ? 'text-cobalt' : 'text-soft'}`}>
                <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={icon} /></svg>
                {label}
              </Link>
            ))}
            <Link href={RECORD} className="ml-2 inline-flex items-center h-13 px-6 rounded-full bg-flame text-ink text-base font-black transition active:scale-95">记一局</Link>
          </div>
        </nav>
      )}
    </>
  )
}
