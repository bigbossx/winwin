/// <reference types="vite/client" />
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { AUTH_COOKIE, makeCookie } from './lib/spaces'
import { middleware } from './middleware'

// The password decides which side opens; neither side can reach the other's
// pages or API. No database needed: the API refuses before touching it.

vi.mock('@/lib/db', () => ({ db: new Proxy({}, { get() { throw new Error('reached the database') } }) }))
const cookie = vi.hoisted(() => ({ value: undefined as string | undefined }))
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => cookie }) }))

beforeAll(() => {
  vi.stubEnv('SPACES', '牌友:poker-pw')
  vi.stubEnv('BADMINTON_SPACES', '球友:court-pw')
})
afterAll(() => vi.unstubAllEnvs())

const logins = { poker: () => makeCookie('牌友', 'poker-pw'), badminton: () => makeCookie('球友', 'court-pw') }

async function visit(path: string, login?: keyof typeof logins) {
  const headers = login ? { cookie: `${AUTH_COOKIE}=${encodeURIComponent(await logins[login]())}` } : undefined
  const res = await middleware(new NextRequest(`http://x${path}`, { headers }))
  const to = res.headers.get('location')
  return to ? new URL(to).pathname : 'stays'
}

describe('pages', () => {
  it.each([
    ['badminton', '/badminton', 'stays'],
    ['badminton', '/badminton/players/1', 'stays'],
    ['badminton', '/', '/badminton'],
    ['badminton', '/sessions', '/badminton'],
    ['badminton', '/login', '/badminton'],
    ['poker', '/', 'stays'],
    ['poker', '/sessions', 'stays'],
    ['poker', '/badminton', '/'],
    ['poker', '/badminton/record', '/'],
    ['poker', '/login', '/'],
    [undefined, '/', '/login'],
    [undefined, '/badminton', '/login'],
  ] as const)('%s login at %s -> %s', async (login, path, expected) => {
    expect(await visit(path, login)).toBe(expected)
  })
})

describe('API', () => {
  type Route = Record<string, (req: Request, ctx: { params: Promise<object> }) => Promise<Response>>
  const routes = Object.entries(import.meta.glob<Route>('./app/api/**/route.ts')).filter(([file]) => !file.includes('/auth/'))
  const other = { poker: 'badminton', badminton: 'poker' } as const

  // Covers every route file, so a new one that forgets its side fails here.
  it.each(routes)('%s refuses the other side and strangers', async (file, load) => {
    const side = file.includes('/api/badminton/') ? 'badminton' : 'poker'
    for (const [method, handler] of Object.entries(await load())) {
      for (const login of [other[side], undefined]) {
        cookie.value = login && await logins[login]()
        const res = await handler(new Request('http://x', { method }), { params: Promise.resolve({}) })
        expect(res.status, `${method} as ${login ?? 'nobody'}`).toBe(401)
      }
    }
  })
})
