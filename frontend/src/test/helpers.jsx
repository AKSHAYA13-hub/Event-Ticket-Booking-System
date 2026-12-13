import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

export const DAY = 86_400_000

export const makeEvent = (overrides = {}) => ({
  id: 1, code: 'ROCK-1', name: 'Rock Night', venue: 'City Arena', category: 'concert',
  date_time: new Date(Date.now() + 10 * DAY).toISOString(), ticket_price: 500, seats_available: 10,
  ...overrides,
})

export function renderWithApp(ui, { auth = {}, path = '/', route = '*' } = {}) {
  const value = { user: { id: 1, name: 'Asha', is_admin: false }, loading: false, ...auth }
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={ui} />
          {route !== '*' && <Route path="*" element={<p>elsewhere</p>} />}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}
