import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const NotificationsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const outletContext = useOutletContext();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAll();
      setNotifications(data.notifications || []);
      outletContext?.refreshNotifications?.();
    } catch {
      showToast('Failed to load notifications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [outletContext, showToast]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      outletContext?.refreshNotifications?.();
    } catch {
      showToast('Unable to mark notification as read.', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      outletContext?.refreshNotifications?.();
      showToast('All notifications marked as read.', 'success');
    } catch {
      showToast('Failed to mark all as read.', 'error');
    }
  };

  const goToRequest = (requestId) => {
    if (!requestId) return;
    if (user.role === 'citizen') navigate(`/citizen/track/${requestId}`);
    else if (user.role === 'collector') navigate(`/collector/pickup/${requestId}`);
    else navigate(`/admin/requests/${requestId}`);
  };

  if (loading) return <LoadingSpinner message="Loading notifications..." />;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Notifications</h2>
          <p>Stay updated on pickup approvals, assignments, and status changes.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-outline-green"
            onClick={handleMarkAllRead}
          >
            <CheckCheck size={16} />
            <span>Mark all as read ({unreadCount})</span>
          </button>
        )}
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="You will see updates here whenever request statuses change."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map((item) => (
              <div
                key={item._id}
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: item.isRead ? '#fff' : 'var(--primary-soft)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                    {!item.isRead && <span className="badge badge-green">New</span>}
                  </div>
                  <p
                    style={{
                      color: 'var(--text-secondary)',
                      fontSize: '0.88rem',
                      marginTop: 4,
                    }}
                  >
                    {item.message}
                  </p>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>

                <div className="table-actions">
                  {item.requestId && (
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => goToRequest(item.requestId)}
                    >
                      <ExternalLink size={14} />
                      <span>{item.requestId}</span>
                    </button>
                  )}
                  {!item.isRead && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-green"
                      onClick={() => handleMarkRead(item._id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
