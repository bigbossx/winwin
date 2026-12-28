import Link from 'next/link'

// Building blocks every badminton page is made of.

export const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8'
export const card = 'bg-white rounded-2xl'
export const primaryButton = 'inline-flex items-center justify-center min-h-13 px-8 rounded-full bg-flame text-ink text-lg font-black transition hover:brightness-110 active:scale-[.98] disabled:opacity-40'
export const quietButton = 'inline-flex items-center justify-center min-h-11 px-5 rounded-full bg-white ring-1 ring-inset ring-line text-sm font-bold transition hover:bg-line active:scale-[.98] disabled:opacity-40'
export const fieldClass = 'w-full min-h-12 px-4 rounded-xl border-2 border-line bg-white text-ink text-base outline-none focus:border-cobalt'
export const inlineAction = 'min-h-11 text-sm font-bold text-cobalt hover:underline underline-offset-4'
export const textLink = `inline-flex items-center ${inlineAction}`

// On big screens the header starts at the top of the page, behind the nav (h-16).
export const underNav = 'lg:-mt-16 lg:pt-16'

// Edge to edge: a photo, or blue like the court with its lines running off the corner.
export function Band({ children, className = '', photo }: { children: React.ReactNode; className?: string; photo?: string | null }) {
  return (
    <header className={`relative overflow-hidden bg-cobalt text-white ${underNav}`}>
      {photo ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" />
          {/* Keeps white text readable on any photo. */}
          <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/50 to-ink/30 lg:via-ink/25 lg:via-60% lg:to-ink/95" />
        </>
      ) : (
        <svg aria-hidden viewBox="0 0 1340 610" className="absolute -right-40 -top-16 lg:top-0 w-[720px] lg:w-[1000px] rotate-[-16deg] fill-none stroke-white opacity-10 lg:opacity-20" strokeWidth="7">
          <path d="M4 4H1336V606H4ZM4 50H1336M4 560H1336M80 4V606M1260 4V606M472 4V606M868 4V606M4 305H472M868 305H1336" />
          <path d="M670-30V640" strokeWidth="12" />
        </svg>
      )}
      <div className={`relative ${wrap} ${className}`}>{children}</div>
    </header>
  )
}

export function BackLink({ href, label, onPhoto }: { href: string; label: string; onPhoto?: boolean }) {
  return <Link href={href} className={`inline-flex items-center min-h-11 text-sm font-bold hover:text-white ${onPhoto ? 'mb-2 px-4 rounded-full bg-ink/70 text-white' : 'text-haze'}`}>← {label}</Link>
}

export function PageHeader({ back, title, sub, photo, children }: {
  back?: { href: string; label: string }
  title: string
  sub?: string
  photo?: string | null
  children?: React.ReactNode
}) {
  return (
    <Band photo={photo} className={`${back ? 'pt-2' : 'pt-8 lg:pt-10'} pb-8 lg:pb-10 ${photo ? 'min-h-72 lg:min-h-96' : ''} flex flex-wrap content-end items-end justify-between gap-x-8 gap-y-5`}>
      <div className="min-w-0">
        {back && <BackLink {...back} onPhoto={!!photo} />}
        <h1 className="poster text-[40px] lg:text-[56px] leading-[1.1] break-words">{title}</h1>
        {sub && <p className="text-base text-haze mt-2 break-words">{sub}</p>}
      </div>
      {children}
    </Band>
  )
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-4 mb-1 min-h-11">
        <h2 className="text-xl font-black">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className={`${card} py-12 px-4 text-center text-soft`}>{children}</p>
}

export function ErrorText({ children, className = '' }: { children: string; className?: string }) {
  return children ? <p role="alert" className={`text-base font-bold text-alert ${className}`}>{children}</p> : null
}
