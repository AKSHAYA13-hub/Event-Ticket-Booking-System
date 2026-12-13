import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { makeEvent, renderWithApp } from '../test/helpers'
import EventsPage from './EventsPage'

describe('EventsPage', () => {
  it('lists upcoming events and searches with filters', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([makeEvent()])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([])
    renderWithApp(<EventsPage />)

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Venue'), 'hall')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(search).toHaveBeenCalledWith({ venue: 'hall' })
    expect(await screen.findByText(/no events match/i)).toBeInTheDocument()
  })

  it('can filter by a category outside the suggested list', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([])
    renderWithApp(<EventsPage />)

    await userEvent.type(screen.getByLabelText('Category'), 'comedy')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(search).toHaveBeenCalledWith({ category: 'comedy' })
  })

  it('shows a load error with a retry', async () => {
    vi.spyOn(api, 'listEvents').mockRejectedValue({})
    renderWithApp(<EventsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot reach/i)
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
