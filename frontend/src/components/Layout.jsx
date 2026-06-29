import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [];
  if (user?.role === 'Student') {
    navLinks.push({ to: '/student', label: 'Dashboard', end: true });
    navLinks.push({ to: '/student/resources', label: 'Resources' });
    navLinks.push({ to: '/student/inquiries', label: 'My Inquiries' });
    navLinks.push({ to: '/student/sessions', label: 'Session Requests' });
  }
  if (user?.role === 'Faculty' || user?.role === 'Administrator') {
    navLinks.push({ to: '/faculty', label: 'Dashboard', end: true });
    navLinks.push({ to: '/faculty/resources', label: 'Resources' });
    navLinks.push({ to: '/faculty/inquiries', label: 'Inquiries' });
    navLinks.push({ to: '/faculty/sessions', label: 'Sessions' });
  }


  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <img
              src="/logo.png"
              srcSet="/logo@2x.png 2x, /logo.png 1x"
              alt="Connect Easily"
              width={256}
              height={256}
              decoding="async"
              fetchPriority="high"
              className="h-10 w-auto object-contain sm:h-11"
            />
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive ? 'text-primary-600 font-medium' : 'text-slate-600 hover:text-primary-600'
                }
              >
                {link.label}
              </NavLink>
            ))}
            {user?.role === 'Administrator' && (
              <div className="relative group">
                <button className="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-medium transition-colors">
                  Management
                  <svg className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                <div className="absolute right-0 top-full pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-52">
                  <div className="bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden flex flex-col py-1.5">
                    <NavLink to="/admin" end className={({isActive}) => `px-4 py-2.5 text-sm transition-colors ${isActive ? 'bg-primary-50 text-primary-700 font-bold border-l-2 border-primary-600' : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600 border-l-2 border-transparent'}`}>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        System Settings
                      </div>
                    </NavLink>
                    <NavLink to="/admin/users" className={({isActive}) => `px-4 py-2.5 text-sm transition-colors ${isActive ? 'bg-primary-50 text-primary-700 font-bold border-l-2 border-primary-600' : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600 border-l-2 border-transparent'}`}>
                      <div className="flex items-center gap-2">
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                         Users
                      </div>
                    </NavLink>
                  </div>
                </div>
              </div>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">
              {user?.name} <span className="text-slate-400">({user?.role})</span>
            </span>
            <button
              onClick={handleLogout}
              className="btn-secondary text-sm"
            >
              Logout
            </button>
            <button
              type="button"
              className="md:hidden rounded p-2 text-slate-600 hover:bg-slate-100"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `rounded-lg py-2 px-3 ${isActive ? 'font-medium bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              {user?.role === 'Administrator' && (
                <div className="mt-2 pt-2 border-t border-slate-100">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 my-2">Management</div>
                  <NavLink
                    to="/admin"
                    end
                    className={({ isActive }) => `rounded-lg py-2 px-3 flex items-center gap-2 ${isActive ? 'font-medium bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    System Settings
                  </NavLink>
                  <NavLink
                    to="/admin/users"
                    className={({ isActive }) => `rounded-lg py-2 px-3 flex items-center gap-2 ${isActive ? 'font-medium bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    Users
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
