import { describe, expect, it } from 'vitest'
import { errorMessage } from '../api/client'
import { DAY, makeEvent } from '../test/helpers'
import { buildSearchParams, eventStatus } from './format'

describe('eventStatus', () => {
  it('knows whether an event is open, sold out or started', () => {
    expect(eventStatus(makeEvent(), Date.now())).toBe('open')
    expect(eventStatus(makeEvent({ seats_available: 0 }), Date.now())).toBe('soldOut')
    expect(eventStatus(makeEvent(), Date.now() + 11 * DAY)).toBe('started')
  })
})

describe('buildSearchParams', () => {
  it('drops blank filters and covers whole days', () => {
    const params = buildSearchParams({ name: ' rock ', venue: '', min_price: '0', date_from: '2030-05-01', date_to: '2030-05-01' })

    expect(params).toEqual({
      name: 'rock', min_price: '0',
      date_from: new Date('2030-05-01T00:00:00').toISOString(),
      date_to: new Date('2030-05-01T23:59:59.999').toISOString(),
    })
  })
})

describe('errorMessage', () => {
  it('reads API, validation and network errors', () => {
    expect(errorMessage({ response: { data: { detail: 'Sold out' } } })).toBe('Sold out')
    expect(errorMessage({ response: { data: { detail: [{ loc: ['body', 'name'], msg: 'Field required' }] } } })).toBe('name: Field required')
    expect(errorMessage({})).toMatch(/cannot reach the server/i)
  })
})
