import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/patients', label: 'Patients', icon: '🧑‍⚕️' },
  { to: '/doctors', label: 'Doctors', icon: '👨‍⚕️' },
  { to: '/rooms', label: 'Rooms', icon: '🛏️' },
  { to: '/billing', label: 'Billing', icon: '💳' }
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 bg-slate-900 text-slate-100 flex flex-col">
        <div className="px-5 py-5 text-lg font-semibold border-b border-slate-700">
          🏥 HMS
        </div>
        <nav className="flex-1 px-2 py-4 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md text-sm ${
                  isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <span>{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-slate-700 text-sm">
          <div className="font-medium">{user?.firstName} {user?.lastName}</div>
          <div className="text-slate-400 text-xs mb-2">{user?.role}</div>
          <button onClick={handleLogout} className="text-red-400 hover:text-red-300 text-xs">
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 bg-gray-100 p-6 overflow-y-auto">{children}</main>
    </div>
  );
}
