import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dashboardPathForRole } from '../utils/format';

export default function PublicLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div
      className={
        isHome
          ? 'min-h-screen bg-ink text-white'
          : 'min-h-screen bg-[radial-gradient(circle_at_top_left,_#d8f3ef_0%,_transparent_35%),radial-gradient(circle_at_bottom_right,_#e8eef2_0%,_transparent_40%),linear-gradient(180deg,#f7fbfb_0%,#eef4f6_100%)]'
      }
    >
      <header
        className={`mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 ${
          isHome ? 'relative z-20' : ''
        }`}
      >
        <Link
          to="/"
          className={`font-display text-3xl tracking-tight ${isHome ? 'text-white' : 'text-ink'}`}
        >
          MediTrack
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <NavLink
            to="/find-report"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 transition ${
                isHome
                  ? isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                  : isActive
                    ? 'bg-white text-teal'
                    : 'text-ink-soft hover:text-ink'
              }`
            }
          >
            Find Report
          </NavLink>
          {user ? (
            <Link
              to={dashboardPathForRole(user.role)}
              className="rounded-lg bg-teal px-3 py-2 text-white hover:bg-teal-deep"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className={`rounded-lg px-3 py-2 transition ${
                isHome
                  ? 'bg-white text-ink hover:bg-teal-soft'
                  : 'bg-teal text-white hover:bg-teal-deep'
              }`}
            >
              Login
            </Link>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer
        className={`mx-auto w-full max-w-6xl px-5 pb-10 text-sm ${
          isHome ? 'relative z-20 text-white/55' : 'mt-16 text-ink-soft'
        }`}
      >
        © {new Date().getFullYear()} MediTrack Reports · Secure medical report management
      </footer>
    </div>
  );
}
