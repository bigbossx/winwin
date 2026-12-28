// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MatchEditor from './MatchEditor'
import MatchRecorder from './MatchRecorder'
import { api } from '@/lib/client'
import { draftOf } from '@/lib/badminton/outing'
import { EMPTY_VENUE } from '@/lib/badminton/venue'

vi.mock('@/lib/client', () => ({ api: vi.fn() }))
const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))

const server = vi.mocked(api)
const people = ['阿伟', '小林', 'Mia', '老陈', '大刘'].map(name => ({ id: name, name, created_at: '' }))
const venue = { id: 'v1', name: '老地方', address: null, photo_url: null, meituan_url: null }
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
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); vi.useRealTimers() })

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
    open({ venues: [], outing: { date: '2026-12-27', venueId: '__new__', newVenue: { ...EMPTY_VENUE, name: '新馆' } } })
    server.mockResolvedValueOnce({ ...venue, id: 'v2', name: '新馆' }).mockRejectedValueOnce(new Error('网络断了'))
    tap('阿伟、小林赢了'); tap('16')
    await screen.findByText('网络断了')
    tap('16')
    await screen.findByText('刚记了 1 局')
    expect(server.mock.calls.filter(([, path]) => path === '/api/badminton/venues')).toHaveLength(1)
    expect(saves().at(-1)).toMatchObject({ venue_id: 'v2' })
  })
})

describe('adding a venue', () => {
  it('fills in the place picked from the search', async () => {
    const place = { id: 'p1', name: '徐汇羽毛球馆', address: '徐汇区漕溪路1号', photo_url: 'https://a.com/1.jpg' }
    open({ venues: [], outing: { date: '2026-12-27', venueId: '__new__', newVenue: EMPTY_VENUE } })
    if (!screen.queryByLabelText('球馆名称')) fireEvent.click(screen.getByText('改'))
    server.mockResolvedValueOnce([place])
    fireEvent.change(screen.getByLabelText('球馆名称'), { target: { value: '徐汇' } })
    fireEvent.click(await screen.findByText('徐汇羽毛球馆', {}, { timeout: 2000 }))
    tap('阿伟、小林赢了'); tap('16')
    await screen.findByText('刚记了 1 局')
    const { id: _, ...picked } = place
    expect(server).toHaveBeenCalledWith('POST', '/api/badminton/venues', { ...picked, meituan_url: null })
  })
})

describe('dragging people', () => {
  // jsdom has no layout: a 200x200 court with a spot in each quarter, bench below.
  const at: Record<string, [number, number]> = { b0: [50, 50], b1: [150, 50], a0: [50, 150], a1: [150, 150] }
  const bench: [number, number] = [50, 300]
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const center = at[(this as HTMLElement).dataset?.spot ?? '']
      return center ? new DOMRect(center[0] - 10, center[1] - 10, 20, 20) : new DOMRect(0, 0, 200, 200)
    })
    document.elementFromPoint = () => screen.queryByRole('button', { name: '大刘' })
  })
  const point = ([clientX, clientY]: [number, number], pointerType: string) => ({ clientX, clientY, pointerType, pointerId: 1, isPrimary: true, button: 0 })
  const press = (name: string, from: [number, number], type = 'touch') => fireEvent.pointerDown(screen.getByRole('button', { name }), point(from, type))
  const release = (to: [number, number], type = 'touch') => { fireEvent.pointerMove(window, point(to, type)); fireEvent.pointerUp(window, point(to, type)) }
  const winners = () => screen.getAllByRole('button', { name: /赢了$/ }).map(b => b.textContent)

  it('swaps two people on court, and the click that follows is not a tap', () => {
    open()
    press('小林', at.a1)
    release([140, 60]) // near Mia's partner, not exactly on them
    expect(winners()).toEqual(['阿伟、老陈', 'Mia、小林'])
    fireEvent.click(screen.getByRole('button', { name: '小林' }), { detail: 1 })
    expect(screen.getByRole('button', { name: '小林' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('swaps with the bench in both directions; a finger has to rest on the bench first', () => {
    vi.useFakeTimers()
    open()
    press('大刘', bench)
    release(at.b0) // scrolling
    expect(winners()).toEqual(['阿伟、小林', 'Mia、老陈'])
    press('大刘', bench)
    act(() => { vi.advanceTimersByTime(300) })
    release(at.b0)
    expect(winners()).toEqual(['阿伟、小林', '大刘、老陈'])
    document.elementFromPoint = () => screen.queryByRole('button', { name: 'Mia' })
    press('大刘', at.b0)
    release(bench)
    expect(winners()).toEqual(['阿伟、小林', 'Mia、老陈'])
  })

  it('does nothing when the browser takes over the gesture', () => {
    open()
    press('小林', at.a1)
    fireEvent.pointerMove(window, point(at.b0, 'touch'))
    fireEvent.pointerCancel(window, point(at.b0, 'touch'))
    fireEvent.pointerUp(window, point(at.b0, 'touch'))
    expect(winners()).toEqual(['阿伟、小林', 'Mia、老陈'])
  })
})

describe('who came', () => {
  const crowd = [...people, { id: '阿杰', name: '阿杰', created_at: '' }]

  it('asks once, offers only them, and remembers for the day', () => {
    open({ players: crowd })
    fireEvent.click(screen.getByRole('checkbox', { name: '大刘' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mia' })) // was on court, not here today
    tap('来了谁？好了')
    expect(screen.queryByRole('button', { name: '阿杰' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Mia' })).toBeNull()
    expect(screen.getByText('空位')).toBeTruthy()
    tap('大刘')
    screen.getByRole('button', { name: '大刘、老陈赢了' })

    cleanup()
    open({ players: crowd })
    screen.getByRole('button', { name: '来了 4 人改' })
    expect(screen.queryByRole('checkbox')).toBeNull()

    cleanup()
    open({ players: crowd, outing: draftOf('2026-12-28', venue) })
    screen.getByRole('checkbox', { name: '阿杰' })
  })
})

describe('adding people', () => {
  it('adds a pasted list, reuses who is known, and fills the court', async () => {
    server.mockImplementation(async (_m, _p, body) => { const { name } = body as { name: string }; return { id: name, name, created_at: '' } })
    open({ players: people.slice(0, 1), last: undefined })
    tap('+ 新球友')
    fireEvent.change(screen.getByLabelText('新球友名字'), { target: { value: '阿伟 小林\nMia、老陈' } })
    tap('添加 4 人')
    await screen.findByRole('button', { name: '阿伟、小林赢了' })
    screen.getByRole('button', { name: 'Mia、老陈赢了' })
    expect(server).toHaveBeenCalledTimes(3)
  })

  it('keeps the names that were not added', async () => {
    open({ players: [], last: undefined })
    server.mockResolvedValueOnce({ id: '阿伟', name: '阿伟', created_at: '' }).mockRejectedValueOnce(new Error('网络断了'))
    tap('+ 新球友')
    const box = screen.getByLabelText('新球友名字') as HTMLTextAreaElement
    fireEvent.change(box, { target: { value: '阿伟 小林 Mia' } })
    tap('添加 3 人')
    await screen.findByText('网络断了')
    expect(box.value).toBe('小林 Mia')
    screen.getByRole('button', { name: '阿伟' })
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
