import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import toast from 'react-hot-toast';

export default function RoleRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, user } = useAuthStore(s => ({
    isAuthenticated: s.isAuthenticated,
    user: s.user,
  }));
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    toast.error('You do not have permission to access this page.');
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}
