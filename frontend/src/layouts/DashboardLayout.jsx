import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Leaf,
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  MapPin,
  Bell,
  User,
  Truck,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { notificationService } from '../services/notificationService';

const ROLE_NAV = {
  citizen: [
    { to: '/citizen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/citizen/create-request', label: 'Create Request', icon: PlusCircle },
    { to: '/citizen/my-requests', label: 'My Requests', icon: ClipboardList },
    { to: '/citizen/track', label: 'Track Request', icon: MapPin },
    { to: '/citizen/notifications', label: 'Notifications', icon: Bell, hasBadge: true },
    { to: '/citizen/profile', label: 'Profile', icon: User },
  ],
  collector: [
    { to: '/collector/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/collector/requests', label: 'Assigned Requests', icon: Truck },
    { to: '/collector/notifications', label: 'Notifications', icon: Bell, hasBadge: true },
    { to: '/collector/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/requests', label: 'Manage Requests', icon: ClipboardList },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/collectors', label: 'Manage Collectors', icon: Truck },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell, hasBadge: true },
    { to: '/admin/profile', label: 'Admin Profile', icon: User },
  ],
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = ROLE_NAV[user?.role] || [];

  const loadUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getAll();
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore silent badge refresh failures
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount, location.pathname]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notificationsPath = `/${user?.role}/notifications`;
  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Leaf size={22} />
          </div>
          <div className="brand-text">
            <h1>EcoTrack Waste</h1>
            <span>Smart Waste System</span>
          </div>
          <button
            type="button"
            className="menu-toggle-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">{user?.role} portal</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.hasBadge && unreadCount > 0 && (
                  <span className="nav-badge">{unreadCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-outline-danger"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="topbar-title">Smart Waste Management</div>
              <div className="topbar-subtitle">
                Waste Collection Requests & Tracking System
              </div>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate(notificationsPath)}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </button>

            <div
              className="user-pill"
              onClick={() => navigate(`/${user?.role}/profile`)}
              style={{ cursor: 'pointer' }}
              title="View Profile"
            >
              <div className="user-avatar">{initials}</div>
              <div className="user-meta">
                <strong>{user?.name}</strong>
                <span>{user?.role}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet context={{ refreshNotifications: loadUnreadCount }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
