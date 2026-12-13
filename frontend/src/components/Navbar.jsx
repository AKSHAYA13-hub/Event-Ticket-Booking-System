import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkStyle = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:text-white'}`

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-auto font-display text-2xl font-extrabold">Showgate</Link>
        {user ? (
          <>
            <NavLink to="/" end className={linkStyle}>Events</NavLink>
            <NavLink to="/bookings" className={linkStyle}>My Bookings</NavLink>
            {user.is_admin && <NavLink to="/admin" className={linkStyle}>Admin</NavLink>}
            <button onClick={logout} className="rounded-md border border-white/30 px-3 py-2 text-sm hover:bg-white/10">
              Log out<span className="sr-only"> {user.name}</span>
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkStyle}>Log in</NavLink>
            <NavLink to="/register" className={linkStyle}>Sign up</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}
