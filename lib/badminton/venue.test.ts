import { describe, expect, it } from 'vitest'
import { amapLinks, isLocation, largePhoto, toPlaces } from './venue'

describe('toPlaces', () => {
  it('takes the first photo over https and puts the district before the address', () => {
    expect(toPlaces([{ id: '1', name: '羽毛球馆', location: '121.43,31.19', adname: '徐汇区', address: '漕溪路1号', photos: [{ url: 'http://a.com/1.jpg' }, { url: 'http://a.com/2.jpg' }] }]))
      .toEqual([{ id: '1', name: '羽毛球馆', address: '徐汇区漕溪路1号', photo_url: 'https://a.com/1.jpg', location: '121.43,31.19' }])
  })
  it('copes with missing fields', () => {
    expect(toPlaces([{ id: '1', name: '球馆', address: [], location: [], photos: [] }])).toEqual([{ id: '1', name: '球馆', address: null, photo_url: null, location: null }])
  })
})

describe('isLocation', () => {
  it('accepts coordinates only', () => {
    for (const ok of ['121.436525,31.194729', '-0.1,51']) expect(isLocation(ok)).toBe(true)
    for (const bad of ['', '121.4', '200,31', '121,95', '121,31&key=x', '121,31|1,2', null, []]) expect(isLocation(bad)).toBe(false)
  })
})

describe('amapLinks', () => {
  const venue = { name: '东馆 & 西馆', address: '漕溪路1号', photo_url: null, location: '121.43,31.19' }
  it('shows and navigates to the spot', () => {
    expect(amapLinks(venue).show).toContain('position=121.43,31.19&name=%E4%B8%9C%E9%A6%86%20%26%20')
    expect(amapLinks(venue).go).toContain('to=121.43,31.19,')
  })
  it('falls back to a search', () => {
    expect(amapLinks({ ...venue, location: null })).toEqual({ show: expect.stringContaining('search?keyword='), go: null })
  })
})

describe('largePhoto', () => {
  it('asks Amap for the large one and leaves other addresses alone', () => {
    expect(largePhoto('https://store.is.autonavi.com/showpic/ab12')).toBe('https://store.is.autonavi.com/showpic/ab12?type=pic')
    for (const url of ['https://store.is.autonavi.com/showpic/ab12?type=pic', 'https://a.com/1.jpg', null]) expect(largePhoto(url)).toBe(url)
  })
})
