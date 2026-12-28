import { describe, expect, it } from 'vitest'
import { findLink, toPlaces } from './venue'

describe('toPlaces', () => {
  it('takes the first photo over https and puts the district before the address', () => {
    expect(toPlaces([{ id: '1', name: '羽毛球馆', adname: '徐汇区', address: '漕溪路1号', photos: [{ url: 'http://a.com/1.jpg' }, { url: 'http://a.com/2.jpg' }] }]))
      .toEqual([{ id: '1', name: '羽毛球馆', address: '徐汇区漕溪路1号', photo_url: 'https://a.com/1.jpg' }])
  })
  it('copes with missing fields', () => {
    expect(toPlaces([{ id: '1', name: '球馆', address: [], photos: [] }])).toEqual([{ id: '1', name: '球馆', address: null, photo_url: null }])
  })
})

describe('findLink', () => {
  it('finds the link inside shared text', () => {
    expect(findLink('【某某羽毛球馆】http://dpurl.cn/AbC12，快来看看')).toBe('http://dpurl.cn/AbC12')
    expect(findLink('没有链接')).toBeNull()
  })
})
