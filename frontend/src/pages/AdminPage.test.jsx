import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { makeEvent, renderWithApp } from '../test/helpers'
import AdminPage from './AdminPage'

const click = (name) => userEvent.click(screen.getByRole('button', { name }))

async function open() {
  renderWithApp(<AdminPage />)
  await screen.findByText('Rock Night')
}

describe('AdminPage', () => {
  beforeEach(() => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([makeEvent()])
  })

  it('validates a new event before sending it', async () => {
    const create = vi.spyOn(api, 'createEvent')
    await open()

    await click('New event')
    await click('Create event')

    expect(screen.getByRole('alert')).toHaveTextContent('Fill in every field')
    expect(create).not.toHaveBeenCalled()
  })

  it('sends only the fields that changed, so seats are not overwritten', async () => {
    const update = vi.spyOn(api, 'updateEvent').mockResolvedValue({})
    await open()

    await click('Edit Rock Night')
    await userEvent.clear(screen.getByLabelText('Name'))
    await userEvent.type(screen.getByLabelText('Name'), 'Jazz Night')
    await click('Save changes')

    expect(update).toHaveBeenCalledWith(1, { name: 'Jazz Night' })
  })

  it('adds seats', async () => {
    const addSeats = vi.spyOn(api, 'addSeats').mockResolvedValue({})
    await open()

    await userEvent.type(screen.getByLabelText('Seats to add to Rock Night'), '50')
    await click('Add seats to Rock Night')

    expect(addSeats).toHaveBeenCalledWith(1, 50)
  })

  it('deletes only after confirmation', async () => {
    const remove = vi.spyOn(api, 'deleteEvent').mockResolvedValue()
    await open()

    await click('Delete Rock Night')
    expect(remove).not.toHaveBeenCalled()
    await click('Yes, delete it')

    expect(remove).toHaveBeenCalledWith(1)
  })
})
