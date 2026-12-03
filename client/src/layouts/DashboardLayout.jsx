import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui';

const menus = {
  SUPER_ADMIN: [
    { to: '/admin', label: 'Home', end: true },
    { to: '/admin/hospitals', label: 'Hospitals' },
    { to: '/admin/profile', label: 'Profile' },
  ],
  HOSPITAL: [
    { to: '/hospital', label: 'Home', end: true },
    { to: '/hospital/agents', label: 'Agents' },
    { to: '/hospital/agencies', label: 'Agencies' },
    { to: '/hospital/workers', label: 'Workers' },
    { to: '/hospital/reports', label: 'Reports' },
    { to: '/hospital/profile', label: 'Profile' },
  ],
  AGENCY: [
    { to: '/agency', label: 'Dashboard', end: true },
    { to: '/agency/search', label: 'Search' },
    { to: '/agency/reports', label: 'Reports' },
    { to: '/agency/profile', label: 'Profile' },
  ],
  AGENT: [
    { to: '/agent', label: 'Home', end: true },
    { to: '/agent/profile', label: 'Profile' },
  ],
};

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = menus[role] || [];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f8f9_0%,#e9f1f3_100%)]">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-4 md:px-6">
        <aside className="hidden w-64 shrink-0 flex-col rounded-3xl border border-line bg-ink p-5 text-white md:flex">
          <Link to="/" className="font-display text-3xl">
            MediTrack
          </Link>
          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-teal-soft/80">
            {role.replace('_', ' ')}
          </p>
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive ? 'bg-teal text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-white/60">{user?.email}</p>
            <Button variant="ghost" className="mt-3 w-full text-white hover:bg-white/10" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 md:hidden">
            <Link to="/" className="font-display text-2xl text-ink">
              MediTrack
            </Link>
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${
                    isActive ? 'bg-teal text-white' : 'bg-white text-ink-soft border border-line'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="flex-1 animate-fade">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
