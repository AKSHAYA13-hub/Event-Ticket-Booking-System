import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { EmptyState } from './components/Feedback'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import AdminPage from './pages/AdminPage'
import EventDetailsPage from './pages/EventDetailsPage'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import MyBookingsPage from './pages/MyBookingsPage'
import RegisterPage from './pages/RegisterPage'

const protect = (page, adminOnly) => <ProtectedRoute adminOnly={adminOnly}>{page}</ProtectedRoute>

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={protect(<EventsPage />)} />
            <Route path="/events/:id" element={protect(<EventDetailsPage />)} />
            <Route path="/bookings" element={protect(<MyBookingsPage />)} />
            <Route path="/admin" element={protect(<AdminPage />, true)} />
            <Route path="*" element={<EmptyState title="Page not found"><Link to="/" className="underline">Go to events</Link></EmptyState>} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}
