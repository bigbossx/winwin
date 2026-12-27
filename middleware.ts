import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyActiveSpace, AUTH_COOKIE } from '@/lib/spaces'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(AUTH_COOKIE)?.value
  const space = await verifyActiveSpace(token)
  const authed = space !== null
  const home = space?.kind === 'badminton' ? '/badminton' : '/'

  if (pathname.startsWith('/login')) {
    if (authed) return NextResponse.redirect(new URL(home, request.url))
    return NextResponse.next()
  }

  if (!authed) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Each space only gets its own pages.
  const onBadminton = pathname === '/badminton' || pathname.startsWith('/badminton/')
  if (onBadminton !== (space.kind === 'badminton')) {
    return NextResponse.redirect(new URL(home, request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon).*)'],
}
