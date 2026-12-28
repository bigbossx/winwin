// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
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
const venue = { id: 'v1', name: '老地方', address: null, photo_url: null, location: null }
const last = { a1: '阿伟', a2: '小林', b1: 'Mia', b2: '老陈', score_a: 21, score_b: 17 }

const before = { ...last, id: 'm0', note: null, date: '2026-12-20' }

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const saves = () => server.mock.calls.filter(([method, path]) => method === 'POST' && path === '/api/badminton/matches').map(([, , body]) => body)

const recorded = () => screen.findByText(/^✓ 已记/)
const sides = () => screen.getAllByRole('button', { name: /赢了$/ }).map(b => b.getAttribute('aria-label')!.replace('赢了', ''))

function open(props: Partial<React.ComponentProps<typeof MatchRecorder>> = {}) {
  render(<MatchRecorder players={people} venues={[venue]} outing={draftOf('2026-12-27', venue)} earlier={[before]} back="/badminton" {...props} />)
}

beforeEach(() => {
  let id = 0
  server.mockReset().mockImplementation(async (_method, path) => (path === '/api/badminton/venues' ? { ...venue, id: 'v2', name: '新馆' } : { id: `m${++id}` }))
})
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); vi.useRealTimers() })

describe('recording', () => {
  it('records the same four again with two taps', async () => {
    open()
    tap('阿伟、小林赢了')
    tap('16')
    await recorded()
    expect(saves()).toEqual([{ date: '2026-12-27', venue_id: 'v1', ...last, score_b: 16 }])
  })

  it('keeps the teams for the next game and counts the day', async () => {
    open({ earlier: [{ ...before, date: '2026-12-27' }] })
    screen.getByText('第 2 局')
    tap('阿伟、小林赢了'); tap('16')
    expect((await recorded()).textContent).toBe('✓ 已记 21:16，接着记第 3 局')
    expect(sides()).toEqual(['阿伟、小林', 'Mia、老陈'])
    screen.getByText('这天打了 2 局')
  })

  it('swaps partners and brings someone in from the bench', async () => {
    open()
    tap('小林'); tap('Mia') // now 阿伟+Mia against 小林+老陈
    tap('大刘'); tap('老陈')
    tap('小林、大刘赢了'); tap('20 分以上'); tap('26:24')
    await recorded()
    expect(saves()[0]).toMatchObject({ a1: '阿伟', a2: 'Mia', b1: '小林', b2: '大刘', score_a: 24, score_b: 26 })
  })

  it('brings on a whole pair that played before', () => {
    open({ earlier: [before, { ...before, id: 'x', a1: '大刘', a2: 'Mia', b1: '阿伟', b2: '小林' }] })
    tap('左边换搭档'); tap('大刘、Mia')
    expect(sides()).toEqual(['大刘、Mia', '阿伟、老陈'])
  })

  it('records games to 15 or with a deciding point, and remembers the target', async () => {
    open()
    tap('阿伟、小林赢了'); tap('15 分制'); tap('9')
    await recorded()
    tap('Mia、老陈赢了'); tap('14 分以上'); tap('15:14')
    await waitFor(() => expect(saves()).toHaveLength(2))
    expect(saves()).toMatchObject([{ score_a: 15, score_b: 9 }, { score_a: 14, score_b: 15 }])
  })

  it('lets you take back who won before the score is picked', () => {
    open()
    tap('阿伟、小林赢了'); tap('阿伟、小林赢了')
    expect(screen.queryByText(/得了几分/)).toBeNull()
  })

  it('refuses a winner until everyone is on court', () => {
    open({ earlier: [] })
    tap('阿伟')
    tap('阿伟赢了')
    expect(screen.getByRole('alert').textContent).toBe('两边人还没选齐')
    expect(saves()).toEqual([])
  })

  it('takes back the last game', async () => {
    open()
    tap('Mia、老陈赢了'); tap('9')
    await recorded()
    tap('撤销')
    await waitFor(() => expect(screen.queryByText(/已记/)).toBeNull())
    expect(server).toHaveBeenLastCalledWith('DELETE', '/api/badminton/matches/m1')
  })

  it('says why a game was not saved and keeps the court for another try', async () => {
    open()
    server.mockRejectedValueOnce(new Error('网络断了'))
    tap('阿伟、小林赢了'); tap('16')
    expect((await screen.findByRole('alert')).textContent).toBe('网络断了')
    tap('16')
    await recorded()
  })

  it('creates a new venue once, even when the first save fails', async () => {
    open({ venues: [], outing: { date: '2026-12-27', venueId: '__new__', newVenue: { ...EMPTY_VENUE, name: '新馆' } } })
    server.mockResolvedValueOnce({ ...venue, id: 'v2', name: '新馆' }).mockRejectedValueOnce(new Error('网络断了'))
    tap('阿伟、小林赢了'); tap('16')
    await screen.findByText('网络断了')
    tap('16')
    await recorded()
    expect(server.mock.calls.filter(([, path]) => path === '/api/badminton/venues')).toHaveLength(1)
    expect(saves().at(-1)).toMatchObject({ venue_id: 'v2' })
  })
})

describe('adding a venue', () => {
  it('fills in the place picked from the search', async () => {
    const place = { id: 'p1', name: '徐汇羽毛球馆', address: '徐汇区漕溪路1号', photo_url: 'https://a.com/1.jpg', location: '121.43,31.19' }
    open({ venues: [], outing: { date: '2026-12-27', venueId: '__new__', newVenue: EMPTY_VENUE } })
    if (!screen.queryByLabelText('球馆名称')) fireEvent.click(screen.getByTitle('改日期或球馆'))
    server.mockResolvedValueOnce([place])
    fireEvent.change(screen.getByLabelText('球馆名称'), { target: { value: '徐汇' } })
    fireEvent.click(await screen.findByText('徐汇羽毛球馆', {}, { timeout: 2000 }))
    tap('阿伟、小林赢了'); tap('16')
    await recorded()
    const { id: _, ...picked } = place
    expect(server).toHaveBeenCalledWith('POST', '/api/badminton/venues', picked)
  })
})

describe('where and when', () => {
  it('picks the venue with a tap', async () => {
    open({ outing: draftOf('2026-12-27', null) })
    fireEvent.click(screen.getByTitle('改日期或球馆'))
    tap('老地方')
    tap('阿伟、小林赢了'); tap('16')
    await recorded()
    expect(saves()[0]).toMatchObject({ venue_id: 'v1' })
  })
})

describe('who is offered', () => {
  it('puts whoever played that day first', () => {
    open({ earlier: [before, { ...before, id: 'x', date: '2026-12-27', a1: '大刘' }], players: [...people, { id: '阿杰', name: '阿杰', created_at: '' }].reverse() })
    const bench = screen.getAllByRole('button').map(b => b.getAttribute('aria-label')).filter(t => t === '大刘' || t === '阿杰')
    expect(bench).toEqual(['大刘', '阿杰'])
  })
})

describe('adding people', () => {
  it('adds a pasted list, reuses who is known, and fills the court', async () => {
    server.mockImplementation(async (_m, _p, body) => { const { name } = body as { name: string }; return { id: name, name, created_at: '' } })
    open({ players: people.slice(0, 1), earlier: [] })
    tap('+ 新球友')
    fireEvent.change(screen.getByLabelText('新球友名字'), { target: { value: '阿伟 小林\nMia、老陈' } })
    tap('添加 4 人')
    await screen.findByRole('button', { name: '阿伟、小林赢了' })
    screen.getByRole('button', { name: 'Mia、老陈赢了' })
    expect(server).toHaveBeenCalledTimes(3)
  })

  it('lets you pick a character for each new person', async () => {
    server.mockImplementation(async (_m, _p, body) => { const { name, avatar } = body as { name: string; avatar: string }; return { id: name, name, avatar, created_at: '' } })
    open({ players: people.slice(0, 1), earlier: [] })
    tap('+ 新球友')
    fireEvent.change(screen.getByLabelText('新球友名字'), { target: { value: '阿伟 小林 Mia' } })
    expect(screen.queryByRole('button', { name: '给阿伟选头像' })).toBeNull() // already here
    tap('恐龙') // for 小林, then on to Mia
    tap('考拉')
    tap('添加 3 人')
    await screen.findByRole('button', { name: '阿伟、小林赢了' })
    expect(server.mock.calls.map(([, , body]) => body)).toEqual([{ name: '小林', avatar: 'dino' }, { name: 'Mia', avatar: 'koala' }])
  })

  it('keeps the names that were not added', async () => {
    open({ players: [], earlier: [] })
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

describe('highlights', () => {
  it('attaches a note to the game just recorded', async () => {
    open()
    tap('阿伟、小林赢了'); tap('20 分以上'); tap('26:24')
    await screen.findByText('打到最后才赢')
    tap('记一笔高光时刻')
    server.mockResolvedValueOnce({ note: '连救三个赛点' })
    fireEvent.change(screen.getByLabelText('高光时刻'), { target: { value: '连救三个赛点' } })
    tap('记下')
    await screen.findByText('连救三个赛点')
    expect(server).toHaveBeenLastCalledWith('PUT', '/api/badminton/matches/m1/note', { note: '连救三个赛点' })
  })
})

describe('correcting a match', () => {
  it('saves only on 保存修改, and can turn the result around', async () => {
    render(<MatchEditor players={people} match={{ ...before, id: 'm9' }} />)
    tap('Mia、老陈赢了')
    tap('12')
    expect(server).not.toHaveBeenCalled()
    tap('保存修改')
    await waitFor(() => expect(push).toHaveBeenCalledWith('/badminton/2026-12-20'))
    expect(server).toHaveBeenCalledWith('PUT', '/api/badminton/matches/m9', { ...last, score_a: 12, score_b: 21 })
  })
})
