import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, ShieldCheck, ShieldOff } from 'lucide-react';
import { userService } from '../../services/userService';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';
import { StatusBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';

const ManageUsersPage = () => {
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailUser, setDetailUser] = useState(null);
  const [userRequests, setUserRequests] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await userService.getAll({
        role: 'citizen',
        search,
        isActive: statusFilter,
      });
      setUsers(data.users || []);
    } catch {
      showToast('Failed to load citizens.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleViewUser = async (userId) => {
    setDetailLoading(true);
    try {
      const data = await userService.getById(userId);
      setDetailUser(data.user);
      setUserRequests(data.requests || []);
    } catch {
      showToast('Failed to load user details.', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await userService.update(u._id, { isActive: !u.isActive });
      showToast(
        `User ${u.name} ${!u.isActive ? 'activated' : 'deactivated'}.`,
        'success'
      );
      loadUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Manage Users (Citizens)</h2>
          <p>Search registered citizens, inspect activity, and activate or deactivate accounts.</p>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, phone, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Accounts</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading users..." />
        ) : users.length === 0 ? (
          <EmptyState
            title="No citizens found"
            description="No citizen accounts matched your search."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td style={{ maxWidth: 230 }}>{u.address || '—'}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <span
                        className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}
                      >
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleViewUser(u._id)}
                        >
                          <Eye size={14} /> Details
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            u.isActive ? 'btn-outline-danger' : 'btn-outline-green'
                          }`}
                          onClick={() => handleToggleActive(u)}
                        >
                          {u.isActive ? (
                            <>
                              <ShieldOff size={14} /> Deactivate
                            </>
                          ) : (
                            <>
                              <ShieldCheck size={14} /> Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(detailUser) || detailLoading}
        onClose={() => setDetailUser(null)}
        title={`Citizen Details — ${detailUser?.name || ''}`}
        size="lg"
      >
        {detailLoading ? (
          <LoadingSpinner message="Loading user profile..." />
        ) : (
          detailUser && (
            <div>
              <div className="detail-list" style={{ marginBottom: 20 }}>
                <div className="detail-item">
                  <label>Full Name</label>
                  <span>{detailUser.name}</span>
                </div>
                <div className="detail-item">
                  <label>Email</label>
                  <span>{detailUser.email}</span>
                </div>
                <div className="detail-item">
                  <label>Phone</label>
                  <span>{detailUser.phone}</span>
                </div>
                <div className="detail-item">
                  <label>Account Status</label>
                  <span>{detailUser.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <label>Address</label>
                  <span>{detailUser.address || '—'}</span>
                </div>
              </div>

              <h4 style={{ marginBottom: 10, fontSize: '0.95rem' }}>
                Submitted Requests ({userRequests.length})
              </h4>
              {userRequests.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No waste collection requests submitted yet.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Waste Type</th>
                        <th>Quantity</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userRequests.map((r) => (
                        <tr key={r._id}>
                          <td>
                            <strong>{r.requestId}</strong>
                          </td>
                          <td>{r.wasteType}</td>
                          <td>{r.quantity}</td>
                          <td>{formatDate(r.createdAt)}</td>
                          <td>
                            <StatusBadge status={r.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )
        )}
      </Modal>
    </div>
  );
};

export default ManageUsersPage;
