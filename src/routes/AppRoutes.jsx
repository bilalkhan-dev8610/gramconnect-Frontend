/**
 * GramConnect — Application Routes
 *
 * Route Architecture:
 *   Public routes    → No auth required
 *   Protected routes → Requires isAuthenticated
 *   Admin routes     → Requires role: village_admin or super_admin
 *   Super routes     → Requires role: super_admin only
 *
 * All pages are lazy-loaded for optimal bundle splitting.
 * Each route group is wrapped in Suspense with a page skeleton.
 */

import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout   from '@components/layout/PublicLayout';
import AdminLayout    from '@components/layout/AdminLayout';
import AuthLayout     from '@components/layout/AuthLayout';
import ProtectedRoute from '@components/common/ProtectedRoute';
import RoleRoute      from '@components/common/RoleRoute';
import PageLoader     from '@components/common/PageLoader';
import NotFound       from '@pages/NotFound';

// ── Lazy page imports ─────────────────────────────────────────────────────

// Public / Citizen
const Home           = lazy(() => import('@pages/Home'));
const IssueList      = lazy(() => import('@pages/Issues/IssueList'));
const IssueDetail    = lazy(() => import('@pages/Issues/IssueDetail'));
const VillageList    = lazy(() => import('@pages/Villages/VillageList'));
const VillageDetail  = lazy(() => import('@pages/Villages/VillageDetail'));

// Auth
const Login          = lazy(() => import('@pages/Auth/Login'));
const Register       = lazy(() => import('@pages/Auth/Register'));
const ForgotPassword = lazy(() => import('@pages/Auth/ForgotPassword'));
const ResetPassword  = lazy(() => import('@pages/Auth/ResetPassword'));
const VerifyEmail    = lazy(() => import('@pages/Auth/VerifyEmail'));

// Protected citizen
const CreateIssue    = lazy(() => import('@pages/Issues/CreateIssue'));
const MyIssues       = lazy(() => import('@pages/User/MyIssues'));
const Profile        = lazy(() => import('@pages/User/Profile'));
const Notifications  = lazy(() => import('@pages/User/Notifications'));

// Admin panel
const AdminDashboard      = lazy(() => import('@pages/Admin/Dashboard'));
const AdminIssues         = lazy(() => import('@pages/Admin/AdminIssues'));
const AdminIssueDetail    = lazy(() => import('@pages/Admin/AdminIssueDetail'));
const AdminVillages       = lazy(() => import('@pages/Admin/AdminVillages'));
const AdminCategories     = lazy(() => import('@pages/Admin/AdminCategories'));
const AdminUsers          = lazy(() => import('@pages/Admin/AdminUsers'));
const AdminUserDetail     = lazy(() => import('@pages/Admin/AdminUserDetail'));
const Analytics           = lazy(() => import('@pages/Admin/Analytics'));

// ── Route wrapper with Suspense ───────────────────────────────────────────
function Lazy({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

// ── Route Config ──────────────────────────────────────────────────────────
export default function AppRoutes() {
  return (
    <Routes>

      {/* ════════════════════════════════════════════════
          PUBLIC ROUTES  (PublicLayout: Navbar + Footer)
          ════════════════════════════════════════════════ */}
      <Route element={<PublicLayout />}>

        {/* Home */}
        <Route index element={<Lazy><Home /></Lazy>} />

        {/* Issue feed */}
        <Route path="issues">
          <Route index        element={<Lazy><IssueList /></Lazy>} />
          <Route path=":id"   element={<Lazy><IssueDetail /></Lazy>} />

          {/* Protected: create issue */}
          <Route element={<ProtectedRoute />}>
            <Route path="create" element={<Lazy><CreateIssue /></Lazy>} />
          </Route>
        </Route>

        {/* Villages */}
        <Route path="villages">
          <Route index       element={<Lazy><VillageList /></Lazy>} />
          <Route path=":id"  element={<Lazy><VillageDetail /></Lazy>} />
        </Route>

        {/* Protected citizen pages */}
        <Route element={<ProtectedRoute />}>
          <Route path="my-issues"     element={<Lazy><MyIssues /></Lazy>} />
          <Route path="profile"       element={<Lazy><Profile /></Lazy>} />
          <Route path="notifications" element={<Lazy><Notifications /></Lazy>} />
        </Route>

      </Route>

      {/* ════════════════════════════════════════════════
          AUTH ROUTES  (AuthLayout: centered card)
          ════════════════════════════════════════════════ */}
      <Route path="auth" element={<AuthLayout />}>
        <Route path="login"           element={<Lazy><Login /></Lazy>} />
        <Route path="register"        element={<Lazy><Register /></Lazy>} />
        <Route path="forgot-password" element={<Lazy><ForgotPassword /></Lazy>} />
        <Route path="reset-password/:token"  element={<Lazy><ResetPassword /></Lazy>} />
        <Route path="verify-email/:token"    element={<Lazy><VerifyEmail /></Lazy>} />
        {/* Redirect /auth → /auth/login */}
        <Route index element={<Navigate to="login" replace />} />
      </Route>

      {/* ════════════════════════════════════════════════
          ADMIN ROUTES  (AdminLayout: sidebar + topbar)
          Both village_admin and super_admin can access /admin
          ════════════════════════════════════════════════ */}
      <Route
        path="admin"
        element={
          <RoleRoute allowedRoles={['village_admin', 'super_admin']}>
            <AdminLayout />
          </RoleRoute>
        }
      >
        {/* Dashboard — both admin roles */}
        <Route index element={<Lazy><AdminDashboard /></Lazy>} />

        {/* Issue management — both admin roles */}
        <Route path="issues">
          <Route index      element={<Lazy><AdminIssues /></Lazy>} />
          <Route path=":id" element={<Lazy><AdminIssueDetail /></Lazy>} />
        </Route>

        {/* Super admin only routes */}
        <Route element={<RoleRoute allowedRoles={['super_admin']} />}>
          <Route path="villages">
            <Route index element={<Lazy><AdminVillages /></Lazy>} />
          </Route>
          <Route path="categories" element={<Lazy><AdminCategories /></Lazy>} />
          <Route path="users">
            <Route index      element={<Lazy><AdminUsers /></Lazy>} />
            <Route path=":id" element={<Lazy><AdminUserDetail /></Lazy>} />
          </Route>
          <Route path="analytics" element={<Lazy><Analytics /></Lazy>} />
        </Route>

      </Route>

      {/* ════════════════════════════════════════════════
          FALLBACK
          ════════════════════════════════════════════════ */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}
