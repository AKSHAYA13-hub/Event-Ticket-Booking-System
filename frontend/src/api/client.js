import axios from 'axios'

export const TOKEN_KEY = 'token'
export const SESSION_EXPIRED = 'session-expired'

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000' })

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && !error.config.url.endsWith('/login')) {
    window.dispatchEvent(new Event(SESSION_EXPIRED))
  }
  return Promise.reject(error)
})

const data = (request) => request.then((response) => response.data)

export const api = {
  register: (user) => data(http.post('/api/auth/register', user)),
  login: (email, password) => data(http.post('/api/auth/login', { email, password })),
  me: () => data(http.get('/api/auth/me')),
  listEvents: (includePast = false) => data(http.get('/api/events', { params: { include_past: includePast } })),
  searchEvents: (params) => data(http.get('/api/events/search', { params })),
  getEvent: (id) => data(http.get(`/api/events/${id}`)),
  createEvent: (event) => data(http.post('/api/events', event)),
  updateEvent: (id, changes) => data(http.put(`/api/events/${id}`, changes)),
  deleteEvent: (id) => data(http.delete(`/api/events/${id}`)),
  addSeats: (id, seats) => data(http.post(`/api/events/${id}/add-seats`, { seats })),
  book: (id, tickets) => data(http.post(`/api/events/${id}/book`, { tickets })),
  myBookings: () => data(http.get('/api/bookings/me')),
  cancelBooking: (id) => data(http.post(`/api/bookings/${id}/cancel`)),
}

/** Turns any failed request into a sentence that can be shown to the user. */
export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Check that the backend is running.'
  const { detail } = error.response.data ?? {}
  if (Array.isArray(detail)) {
    return detail.map((item) => `${item.loc.slice(1).join('.') || 'input'}: ${item.msg}`).join('. ')
  }
  return detail || 'Something went wrong. Please try again.'
}
