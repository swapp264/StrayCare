import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Menu, X, LogOut, LayoutDashboard, HeartHandshake, ShieldAlert, User as UserIcon } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isNgo } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showNotification('Logged out successfully', 'info');
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Adopt', path: '/adopt' },
    { name: 'Report Distress', path: '/report-rescue', private: true }
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-dark-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-primary-600 hover:opacity-90 transition">
              <span className="text-2xl">🐾</span>
              <span>StrayCare</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              if (link.private && !user) return null;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm font-semibold transition-colors duration-200 ${
                    isActive(link.path)
                      ? 'text-primary-600'
                      : 'text-dark-600 hover:text-primary-500'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-dark-200">
                <Link
                  to={isNgo ? '/admin/dashboard' : '/dashboard'}
                  className="flex items-center gap-1.5 text-sm font-semibold text-dark-700 hover:text-primary-600 transition"
                >
                  {isNgo ? (
                    <LayoutDashboard className="w-4 h-4 text-primary-600" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-primary-600" />
                  )}
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-red-200 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-4 border-l border-dark-200">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-dark-600 hover:text-primary-600 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-primary-600 rounded-xl hover:bg-primary-700 hover:shadow-md hover:shadow-primary-500/20 active:scale-95 transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-dark-500 hover:text-dark-700 p-2 rounded-lg hover:bg-dark-50 transition"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-dark-100 bg-white animate-fade-in">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => {
              if (link.private && !user) return null;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    isActive(link.path)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-dark-600 hover:bg-dark-50 hover:text-dark-900'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {user ? (
              <div className="pt-4 pb-2 border-t border-dark-100 mt-4 space-y-1">
                <div className="px-3 py-2 text-sm font-medium text-dark-500">
                  Logged in as <span className="font-semibold text-dark-900">{user.name}</span>
                </div>
                <Link
                  to={isNgo ? '/admin/dashboard' : '/dashboard'}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-semibold text-dark-700 hover:bg-dark-50 hover:text-dark-900"
                >
                  <LayoutDashboard className="w-5 h-5 text-primary-600" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-dark-100 mt-4 px-3 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-2 rounded-lg border border-dark-300 text-base font-semibold text-dark-700 hover:bg-dark-50"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-2 rounded-lg bg-primary-600 text-base font-semibold text-white hover:bg-primary-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
