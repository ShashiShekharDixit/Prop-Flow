import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

const LoginPage    = lazy(() => import('./pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'));

// Admin
const AdminDashboard  = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminUsers      = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminActivity   = lazy(() => import('./pages/admin/AdminActivity.jsx'));

// Owner
const OwnerDashboard  = lazy(() => import('./pages/owner/OwnerDashboard.jsx'));
const PropertiesPage  = lazy(() => import('./pages/owner/PropertiesPage.jsx'));
const TenantsPage     = lazy(() => import('./pages/owner/TenantsPage.jsx'));
const LeasesPage      = lazy(() => import('./pages/owner/LeasesPage.jsx'));
const PaymentsPage    = lazy(() => import('./pages/owner/PaymentsPage.jsx'));
const MaintenancePage = lazy(() => import('./pages/owner/MaintenancePage.jsx'));

// Tenant
const TenantDashboard    = lazy(() => import('./pages/tenant/TenantDashboard.jsx'));
const TenantPayments     = lazy(() => import('./pages/tenant/TenantPayments.jsx'));
const TenantMaintenance  = lazy(() => import('./pages/tenant/TenantMaintenance.jsx'));
const TenantLease        = lazy(() => import('./pages/tenant/TenantLease.jsx'));

const Loader = () => (
  <div className="page-loader">
    <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading…</span>
  </div>
);

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin')  return <Navigate to="/admin"  replace />;
    if (user.role === 'owner')  return <Navigate to="/owner"  replace />;
    if (user.role === 'tenant') return <Navigate to="/tenant" replace />;
  }
  return children;
}

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')  return <Navigate to="/admin"  replace />;
  if (user.role === 'owner')  return <Navigate to="/owner"  replace />;
  if (user.role === 'tenant') return <Navigate to="/tenant" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<RoleRedirect />} />
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
              <Route index            element={<AdminDashboard />} />
              <Route path="users"     element={<AdminUsers />} />
              <Route path="properties"element={<PropertiesPage />} />
              <Route path="tenants"   element={<TenantsPage />} />
              <Route path="leases"    element={<LeasesPage />} />
              <Route path="payments"  element={<PaymentsPage />} />
              <Route path="maintenance" element={<MaintenancePage />} />
              <Route path="activity"  element={<AdminActivity />} />
            </Route>

            {/* Owner */}
            <Route path="/owner" element={<ProtectedRoute roles={['owner','admin']}><DashboardLayout /></ProtectedRoute>}>
              <Route index               element={<OwnerDashboard />} />
              <Route path="properties"   element={<PropertiesPage />} />
              <Route path="tenants"      element={<TenantsPage />} />
              <Route path="leases"       element={<LeasesPage />} />
              <Route path="payments"     element={<PaymentsPage />} />
              <Route path="maintenance"  element={<MaintenancePage />} />
            </Route>

            {/* Tenant */}
            <Route path="/tenant" element={<ProtectedRoute roles={['tenant']}><DashboardLayout /></ProtectedRoute>}>
              <Route index              element={<TenantDashboard />} />
              <Route path="payments"    element={<TenantPayments />} />
              <Route path="maintenance" element={<TenantMaintenance />} />
              <Route path="lease"       element={<TenantLease />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </SocketProvider>
    </AuthProvider>
  );
}
