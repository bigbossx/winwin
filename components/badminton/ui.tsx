import Link from 'next/link'

// Building blocks every badminton page is made of.

export const primaryButton = 'flex items-center justify-center min-h-14 px-6 bg-ink text-white text-lg font-black transition active:scale-[.98] disabled:opacity-40'
export const quietButton = 'flex items-center justify-center min-h-11 px-4 border-2 border-ink bg-white text-sm font-bold transition active:scale-[.98] disabled:opacity-40'
export const fieldClass = 'w-full min-h-12 px-3 border-2 border-ink bg-white text-base outline-none focus:border-cobalt'
export const inlineAction = 'min-h-11 text-sm font-bold underline underline-offset-4'
export const textLink = 'inline-flex items-center min-h-11 text-sm font-bold underline underline-offset-4'

export function PageHeader({ back, title, sub, children }: {
  back?: { href: string; label: string }
  title: string
  sub?: string
  children?: React.ReactNode
}) {
  return (
    <div className="bg-flame px-5 pt-3 pb-6">
      {back && <Link href={back.href} className="inline-flex items-center min-h-11 text-sm font-bold">← {back.label}</Link>}
      <h1 className="poster text-[44px] leading-none break-words">{title}</h1>
      {sub && <p className="text-base mt-2 break-words">{sub}</p>}
      {children}
    </div>
  )
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="px-5 pt-7">
      <div className="flex items-center justify-between gap-4 mb-2 min-h-11">
        <h2 className="text-xl font-black">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border-2 border-dashed border-line py-10 px-4 text-center text-sm text-soft">{children}</p>
}

export function ErrorText({ children, className = '' }: { children: string; className?: string }) {
  return children ? <p role="alert" className={`text-base font-bold text-alert ${className}`}>{children}</p> : null
}
