import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES } from '../utils/eventMeta'
import { Logo } from './Navbar'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { user } = useAuth()
  return (
    <footer className="mt-24 border-t border-line bg-night-2/70">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Discover concerts, summits, matches and workshops across Hyderabad, and book your seats in a few taps.
          </p>
        </div>
        <div>
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li><Link className="hover:text-ink" to="/">All events</Link></li>
            {user && <li><Link className="hover:text-ink" to="/bookings">My bookings</Link></li>}
            {!user && <li><Link className="hover:text-ink" to="/login">Log in</Link></li>}
            {!user && <li><Link className="hover:text-ink" to="/register">Create an account</Link></li>}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow">Categories</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted">
            {CATEGORIES.map((category) => <li key={category}>{category}</li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        &copy; {YEAR} Showgate. Made for event lovers in Hyderabad.
      </div>
    </footer>
  )
}
