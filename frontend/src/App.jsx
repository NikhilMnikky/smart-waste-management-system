import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Shared Pages
import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';
import RequestDetailsPage from './pages/shared/RequestDetailsPage';

// Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CreateRequestPage from './pages/citizen/CreateRequestPage';
import MyRequestsPage from './pages/citizen/MyRequestsPage';
import TrackRequestPage from './pages/citizen/TrackRequestPage';

// Collector Pages
import CollectorDashboard from './pages/collector/CollectorDashboard';
import AssignedRequestsPage from './pages/collector/AssignedRequestsPage';
import PickupDetailsPage from './pages/collector/PickupDetailsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageRequestsPage from './pages/admin/ManageRequestsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageCollectorsPage from './pages/admin/ManageCollectorsPage';
import ReportsPage from './pages/admin/ReportsPage';

const HomeRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'collector') return <Navigate to="/collector/dashboard" replace />;
  return <Navigate to="/citizen/dashboard" replace />;
};

const App = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Citizen Routes */}
            <Route
              path="/citizen"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CitizenDashboard />} />
              <Route path="create-request" element={<CreateRequestPage />} />
              <Route path="my-requests" element={<MyRequestsPage />} />
              <Route path="requests/:id" element={<RequestDetailsPage />} />
              <Route path="track" element={<TrackRequestPage />} />
              <Route path="track/:id" element={<TrackRequestPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Collector Routes */}
            <Route
              path="/collector"
              element={
                <ProtectedRoute allowedRoles={['collector']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CollectorDashboard />} />
              <Route path="requests" element={<AssignedRequestsPage />} />
              <Route path="pickup/:id" element={<PickupDetailsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="requests" element={<ManageRequestsPage />} />
              <Route path="requests/:id" element={<RequestDetailsPage />} />
              <Route path="users" element={<ManageUsersPage />} />
              <Route path="collectors" element={<ManageCollectorsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<HomeRedirect />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
