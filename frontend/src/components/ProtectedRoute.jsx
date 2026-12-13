import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './Feedback'

/** UX only: the API enforces the same rules on every request. */
export default function ProtectedRoute({ adminOnly = false, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (adminOnly && !user.is_admin) return <Navigate to="/" replace />
  return children
}
