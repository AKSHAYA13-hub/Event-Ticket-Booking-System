import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { makeEvent, renderWithApp } from '../test/helpers'
import BookingModal from './BookingModal'

async function submit(tickets) {
  const input = screen.getByLabelText(/number of tickets/i)
  await userEvent.clear(input)
  if (tickets) await userEvent.type(input, tickets)
  await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }))
}

const open = (onBooked = () => {}) =>
  renderWithApp(<BookingModal event={makeEvent({ seats_available: 4 })} onClose={() => {}} onBooked={onBooked} />)

describe('BookingModal', () => {
  it.each(['', '0', '1.5', '5'])('blocks an invalid ticket count "%s"', async (value) => {
    const book = vi.spyOn(api, 'book')
    open()

    await submit(value)

    expect(screen.getByRole('alert')).toHaveTextContent('from 1 to 4')
    expect(book).not.toHaveBeenCalled()
  })

  it('clears the error once the count is edited', async () => {
    open()
    await submit('9')

    await userEvent.type(screen.getByLabelText(/number of tickets/i), '{Backspace}2')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('books and confirms', async () => {
    const book = vi.spyOn(api, 'book').mockResolvedValue({ tickets: 2, total_price: 1000 })
    const onBooked = vi.fn()
    open(onBooked)

    await submit('2')

    expect(book).toHaveBeenCalledWith(1, 2)
    expect(await screen.findByRole('status')).toHaveTextContent('2 tickets booked')
    expect(onBooked).toHaveBeenCalled()
  })

  it('shows the server error', async () => {
    vi.spyOn(api, 'book').mockRejectedValue({ response: { data: { detail: 'Not enough seats' } } })
    open()

    await submit('2')

    expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats')
  })
})
