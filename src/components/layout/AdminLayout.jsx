import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import { useUIStore } from '@store/index';
import {
  LayoutDashboard, FileText, Map, Tag, Users,
  BarChart2, Menu, X, LogOut, Bell, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin',            label: 'Dashboard',  icon: LayoutDashboard, exact: true         },
  { to: '/admin/issues',     label: 'Issues',     icon: FileText                              },
  { to: '/admin/villages',   label: 'Villages',   icon: Map,             role: 'super_admin'  },
  { to: '/admin/categories', label: 'Categories', icon: Tag,             role: 'super_admin'  },
  { to: '/admin/users',      label: 'Users',      icon: Users,           role: 'super_admin'  },
  { to: '/admin/analytics',  label: 'Analytics',  icon: BarChart2,       role: 'super_admin'  },
];

export default function AdminLayout() {
  const { user, logout } = useAuthStore(s => ({ user: s.user, logout: s.logout }));
  const { sidebarOpen, toggleSidebar, closeSidebar } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  const visibleNav = NAV_ITEMS.filter(item => !item.role || item.role === user?.role);

  const SidebarContent = () => (
    <nav className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-5 border-b border-gray-100">
        <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white text-base">🌿</div>
        <div>
          <p className="text-sm font-bold text-gray-900 leading-none">GramConnect</p>
          <p className="text-xs text-gray-400 mt-0.5">Admin Panel</p>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Signed in as</p>
        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
        <p className="text-xs text-brand-600 capitalize">{user?.role?.replace('_', ' ')}</p>
      </div>

      <div className="flex-1 py-4 space-y-1 px-3 overflow-y-auto">
        {visibleNav.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all no-underline ${
                isActive
                  ? 'bg-brand-50 text-brand-700 border border-brand-100'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </div>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="hidden lg:flex lg:flex-col w-60 bg-white border-r border-gray-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={closeSidebar} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-4 flex-shrink-0">
          <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <NavLink to="/notifications" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 relative">
              <Bell size={20} />
            </NavLink>
            <NavLink to="/" className="flex items-center gap-1 text-xs text-gray-500 hover:text-brand-600 px-2 py-1 rounded-lg hover:bg-gray-100 no-underline">
              View Site <ChevronRight size={14} />
            </NavLink>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
