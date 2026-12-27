'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [['/badminton', '首页'], ['/badminton/sessions', '球局'], ['/badminton/venues', '球馆']]

export default function BadmintonNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="羽毛球" className="bg-flame text-ink font-sans">
      <div className="max-w-4xl mx-auto px-5 flex gap-7">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
            className={`inline-flex items-center min-h-12 text-base font-bold ${pathname === href ? 'underline underline-offset-8 decoration-[3px]' : ''}`}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
