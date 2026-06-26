import { useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, X, LogOut, User, FileText, Settings, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@store/authStore';
import { useNotifications } from '@hooks/index';
import { useClickOutside } from '@hooks/index';
import Avatar from '@components/ui/Avatar';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore(s => ({
    user: s.user, isAuthenticated: s.isAuthenticated, logout: s.logout,
  }));
  const { unreadCount } = useNotifications();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [search, setSearch]         = useState('');
  const menuRef = useRef(null);
  useClickOutside(menuRef, () => setMenuOpen(false));

  const isAdmin = user && ['village_admin', 'super_admin'].includes(user.role);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/issues?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
      <div className="page-container">
        <div className="h-16 flex items-center gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 no-underline flex-shrink-0">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white text-base">🌿</div>
            <span className="text-base font-bold text-gray-900 hidden xs:inline">GramConnect</span>
          </Link>

          {/* Desktop search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-colors"
              />
            </div>
          </form>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1 ml-auto">
            <NavLink to="/issues" className={({isActive}) => `px-3 py-2 rounded-lg text-sm font-medium no-underline ${isActive ? 'text-brand-700 bg-brand-50' : 'text-gray-600 hover:bg-gray-50'}`}>
              Issues
            </NavLink>
            <NavLink to="/villages" className={({isActive}) => `px-3 py-2 rounded-lg text-sm font-medium no-underline ${isActive ? 'text-brand-700 bg-brand-50' : 'text-gray-600 hover:bg-gray-50'}`}>
              Villages
            </NavLink>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 ml-auto md:ml-0">
            {isAuthenticated ? (
              <>
                <Link to="/issues/create" className="hidden sm:inline-flex btn-primary btn-sm">
                  + Report Issue
                </Link>

                <Link to="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User menu */}
                <div className="relative" ref={menuRef}>
                  <button onClick={() => setMenuOpen(o => !o)} className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-gray-100">
                    <Avatar user={user} size="sm" />
                    <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-modal border border-gray-100 py-1.5 animate-slide-down">
                      <div className="px-3 py-2 border-b border-gray-50">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      </div>
                      <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 no-underline">
                        <User size={15} /> Profile
                      </Link>
                      <Link to="/my-issues" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 no-underline">
                        <FileText size={15} /> My Issues
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 no-underline">
                          <Settings size={15} /> Admin Panel
                        </Link>
                      )}
                      <div className="border-t border-gray-50 mt-1 pt-1">
                        <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-left">
                          <LogOut size={15} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/auth/login" className="btn-ghost btn-sm">Sign In</Link>
                <Link to="/auth/register" className="btn-primary btn-sm">Get Started</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(o => !o)} className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-slide-down">
          <div className="page-container py-3 space-y-1">
            <form onSubmit={handleSearch} className="relative mb-2">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </form>
            <Link to="/issues" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 no-underline">Issues</Link>
            <Link to="/villages" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 no-underline">Villages</Link>
            {isAuthenticated ? (
              <>
                <Link to="/issues/create" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-brand-700 bg-brand-50 no-underline">+ Report Issue</Link>
                <Link to="/my-issues" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 no-underline">My Issues</Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 no-underline">Profile</Link>
                {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 no-underline">Admin Panel</Link>}
                <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">Sign Out</button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/auth/login" onClick={() => setMobileOpen(false)} className="btn-secondary btn-md flex-1 justify-center">Sign In</Link>
                <Link to="/auth/register" onClick={() => setMobileOpen(false)} className="btn-primary btn-md flex-1 justify-center">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
