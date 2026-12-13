import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithApp } from '../test/helpers'
import ProtectedRoute from './ProtectedRoute'

const show = (user, adminOnly = false) =>
  renderWithApp(
    <ProtectedRoute adminOnly={adminOnly}><p>secret</p></ProtectedRoute>,
    { auth: { user }, path: '/private', route: '/private' },
  )

describe('ProtectedRoute', () => {
  it('redirects visitors who are not logged in', () => {
    show(null)
    expect(screen.queryByText('secret')).not.toBeInTheDocument()
    expect(screen.getByText('elsewhere')).toBeInTheDocument()
  })

  it('keeps non-admins out of admin pages', () => {
    show({ is_admin: false }, true)
    expect(screen.queryByText('secret')).not.toBeInTheDocument()
  })

  it('lets admins in', () => {
    show({ is_admin: true }, true)
    expect(screen.getByText('secret')).toBeInTheDocument()
  })
})
