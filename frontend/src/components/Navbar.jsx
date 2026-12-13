import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { TicketIcon } from './Icons'

const linkStyle = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-sun' : 'text-muted hover:text-ink'}`

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl gradient-bg text-night shadow-lg shadow-flame/30">
        <TicketIcon size={20} />
      </span>
      Showgate
    </span>
  )
}

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-night/75 backdrop-blur-xl">
      <nav className="container-x flex flex-wrap items-center gap-x-1 gap-y-2 py-3">
        <Link to="/" className="mr-auto" aria-label="Showgate home"><Logo /></Link>
        {user ? (
          <>
            <NavLink to="/" end className={linkStyle}>Events</NavLink>
            <NavLink to="/bookings" className={linkStyle}>My Bookings</NavLink>
            {user.is_admin && <NavLink to="/admin" className={linkStyle}>Admin</NavLink>}
            <span className="ml-2 hidden items-center gap-2 border-l border-line pl-3 sm:flex" aria-hidden="true">
              <span className="grid size-8 place-items-center rounded-full gradient-bg text-sm font-bold text-night">
                {user.name?.trim()?.[0]?.toUpperCase() ?? '?'}
              </span>
            </span>
            <button onClick={logout} className="btn-secondary ml-1 !px-3.5 !py-2">
              Log out<span className="sr-only"> {user.name}</span>
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkStyle}>Log in</NavLink>
            <Link to="/register" className="btn-primary !py-2">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  )
}
