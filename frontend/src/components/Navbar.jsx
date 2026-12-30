import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/upload', label: 'Upload Resume' },
  { to: '/select-project', label: 'Projects' },
  { to: '/select-category', label: 'Tracks' },
  { to: '/questions', label: 'Studio' },
]

export function StarLogo({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
      <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
    </svg>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logoutUser } = usePrep()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logoutUser()
    setMobileOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050816]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-85">
          <StarLogo className="h-5 w-5 text-indigo-300" />
          <span className="text-[17px] font-semibold tracking-tight">ProjIQ</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive
                    ? 'font-semibold text-white'
                    : 'font-medium text-[#94A3B8] hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-xs font-medium text-[#CBD5E1]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="haven-btn-outline px-4 py-2 text-xs"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-white"
              >
                Log in
              </Link>
              <Link to="/upload" className="haven-btn-dark px-5 py-2.5 text-sm">
                Start Prep
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] p-2 text-white hover:bg-white/[0.08] md:hidden"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#080C22]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'text-[#94A3B8] hover:bg-white/[0.05] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="haven-btn-outline w-full py-2"
              >
                Log out ({user.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="haven-btn-outline flex-1 py-2 text-center"
                >
                  Log in
                </Link>
                <Link
                  to="/upload"
                  onClick={() => setMobileOpen(false)}
                  className="haven-btn-dark flex-1 py-2 text-center"
                >
                  Start Prep
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
