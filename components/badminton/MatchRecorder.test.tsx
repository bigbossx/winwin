// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MatchEditor from './MatchEditor'
import MatchRecorder from './MatchRecorder'
import { api } from '@/lib/client'
import { draftOf } from '@/lib/badminton/outing'

vi.mock('@/lib/client', () => ({ api: vi.fn() }))
const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))

const server = vi.mocked(api)
const people = ['阿伟', '小林', 'Mia', '老陈', '大刘'].map(name => ({ id: name, name, created_at: '' }))
const venue = { id: 'v1', name: '老地方', address: null }
const last = { a1: '阿伟', a2: '小林', b1: 'Mia', b2: '老陈', score_a: 21, score_b: 17 }

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const saves = () => server.mock.calls.filter(([method, path]) => method === 'POST' && path === '/api/badminton/matches').map(([, , body]) => body)

function open(props: Partial<React.ComponentProps<typeof MatchRecorder>> = {}) {
  render(<MatchRecorder players={people} venues={[venue]} outing={draftOf('2026-12-27', venue)} last={last} back={{ href: '/badminton', label: '首页' }} {...props} />)
}

beforeEach(() => {
  let id = 0
  server.mockReset().mockImplementation(async (_method, path) => (path === '/api/badminton/venues' ? { ...venue, id: 'v2', name: '新馆' } : { id: `m${++id}`, event_id: 'e1' }))
})
afterEach(cleanup)

describe('recording on the court', () => {
  it('records the same four again with two taps', async () => {
    open()
    tap('阿伟、小林赢了')
    tap('16')
    await screen.findByText('刚记了 1 局')
    expect(saves()).toEqual([{ date: '2026-12-27', venue_id: 'v1', ...last, score_b: 16 }])
  })

  it('swaps partners, brings someone in from the bench, and handles extra points', async () => {
    open()
    tap('小林'); tap('Mia') // now 阿伟+Mia against 小林+老陈
    tap('大刘'); tap('老陈')
    tap('小林、大刘赢了')
    tap('打到加分')
    tap('24')
    await screen.findByText('刚记了 1 局')
    expect(saves()[0]).toMatchObject({ a1: '阿伟', a2: 'Mia', b1: '小林', b2: '大刘', score_a: 24, score_b: 26 })
  })

  it('refuses a winner until everyone is on court', () => {
    open({ last: undefined })
    tap('阿伟')
    tap('阿伟赢了')
    expect(screen.getByRole('alert').textContent).toBe('场上人还没站满')
    expect(saves()).toEqual([])
  })

  it('takes back the last game', async () => {
    open()
    tap('Mia、老陈赢了'); tap('9')
    await screen.findByText('刚记了 1 局')
    tap('撤销上一局')
    await waitFor(() => expect(screen.queryByText(/刚记了/)).toBeNull())
    expect(server).toHaveBeenLastCalledWith('DELETE', '/api/badminton/matches/m1')
  })

  it('says why a game was not saved and keeps the court for another try', async () => {
    open()
    server.mockRejectedValueOnce(new Error('网络断了'))
    tap('阿伟、小林赢了'); tap('16')
    expect((await screen.findByRole('alert')).textContent).toBe('网络断了')
    tap('16')
    await screen.findByText('刚记了 1 局')
  })

  it('creates a new venue once, even when the first save fails', async () => {
    open({ venues: [], outing: { date: '2026-12-27', venueId: '__new__', newVenue: '新馆' } })
    server.mockResolvedValueOnce({ ...venue, id: 'v2', name: '新馆' }).mockRejectedValueOnce(new Error('网络断了'))
    tap('阿伟、小林赢了'); tap('16')
    await screen.findByText('网络断了')
    tap('16')
    await screen.findByText('刚记了 1 局')
    expect(server.mock.calls.filter(([, path]) => path === '/api/badminton/venues')).toHaveLength(1)
    expect(saves().at(-1)).toMatchObject({ venue_id: 'v2' })
  })
})

describe('typing results', () => {
  it('saves the lines it understands, in order, and keeps the others', async () => {
    open()
    tap('打字记')
    const box = screen.getByRole('textbox')
    fireEvent.change(box, { target: { value: '阿伟小林 21 13 mia老陈\n阿伟张三 21 5 Mia大刘\n大刘赢老陈 21:15' } })
    tap('记下这 2 局')
    await screen.findByText('刚记了 2 局')
    expect(saves().map(m => (m as typeof last).score_b)).toEqual([13, 15])
    await waitFor(() => expect((box as HTMLTextAreaElement).value).toBe('阿伟张三 21 5 Mia大刘'))
  })
})

describe('correcting a match', () => {
  it('saves only on 保存修改, and can turn the result around', async () => {
    render(<MatchEditor players={people} match={{ id: 'm9', event_id: 'e1', ...last }} />)
    tap('其实是他们赢了')
    tap('12')
    expect(server).not.toHaveBeenCalled()
    tap('保存修改')
    await waitFor(() => expect(push).toHaveBeenCalledWith('/badminton/e1'))
    expect(server).toHaveBeenCalledWith('PUT', '/api/badminton/matches/m9', { ...last, score_a: 12, score_b: 21 })
  })
})
