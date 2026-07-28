import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/accounts', label: 'Accounts' },
  { to: '/dashboard/transfer', label: 'Transfer' },
  { to: '/dashboard/history', label: 'History' },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="flex w-64 flex-col justify-between bg-ink-950 px-5 py-6 text-cream">
        <div>
          <div className="mb-10 flex items-center gap-2 px-1">
            <span className="text-xl font-display font-semibold tracking-tight">Meridian</span>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-teal-600 text-white' : 'text-cream/70 hover:bg-white/5 hover:text-cream'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="border-t border-white/10 pt-4">
          <p className="px-1 text-sm font-medium">{user?.fullName}</p>
          <p className="mb-3 px-1 text-xs text-cream/50">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-cream/70 hover:bg-white/5 hover:text-cream"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto px-8 py-8 md:px-12">{children}</main>
    </div>
  );
}
