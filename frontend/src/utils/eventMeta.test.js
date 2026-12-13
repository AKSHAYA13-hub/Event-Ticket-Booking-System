import { describe, expect, it } from 'vitest'
import { categoryKey, eventImage } from './eventMeta'

describe('categoryKey', () => {
  it('maps categories, aliases and unknown names', () => {
    expect(categoryKey('Music')).toBe('music')
    expect(categoryKey(' concert ')).toBe('music')
    expect(categoryKey('Workshop')).toBe('workshops')
    expect(categoryKey('Gardening')).toBe('default')
  })
})

describe('eventImage', () => {
  it('always returns the same local banner for the same event', () => {
    const event = { code: 'HMF-2027', category: 'Music' }
    expect(eventImage(event)).toBe(eventImage({ ...event }))
    expect(eventImage(event)).toMatch(/events\/music-[12]\.svg$/)
  })

  it('falls back to a default banner for unknown categories', () => {
    expect(eventImage({ code: 'X', category: 'Gardening' })).toMatch(/events\/default-[12]\.svg$/)
  })
})
