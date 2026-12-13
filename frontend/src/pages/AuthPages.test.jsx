import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithApp } from '../test/helpers'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'

const fill = async (label, value) => userEvent.type(screen.getByLabelText(label), value)

describe('LoginPage', () => {
  it('logs in with the typed credentials', async () => {
    const login = vi.fn().mockResolvedValue()
    renderWithApp(<LoginPage />, { auth: { user: null, login } })

    await fill('Email', 'a@example.com')
    await fill('Password', 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(login).toHaveBeenCalledWith('a@example.com', 'password123')
  })

  it('shows why login failed', async () => {
    const login = vi.fn().mockRejectedValue({ response: { data: { detail: 'Invalid email or password' } } })
    renderWithApp(<LoginPage />, { auth: { user: null, login } })

    await fill('Email', 'a@example.com')
    await fill('Password', 'wrong-password')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })
})

describe('RegisterPage', () => {
  it('rejects a short password before calling the API', async () => {
    const register = vi.fn()
    renderWithApp(<RegisterPage />, { auth: { user: null, register } })

    await fill('Name', 'Asha')
    await fill('Email', 'a@example.com')
    await fill('Password', 'short')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('alert')).toHaveTextContent('at least 8 characters')
    expect(register).not.toHaveBeenCalled()
  })
})
