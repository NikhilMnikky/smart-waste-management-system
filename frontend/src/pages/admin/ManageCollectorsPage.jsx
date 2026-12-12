import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit,
  ClipboardList,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';
import { StatusBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';

const emptyCollectorForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  address: '',
  vehicleNumber: '',
  assignedZone: '',
};

const ManageCollectorsPage = () => {
  const { showToast } = useToast();

  const [collectors, setCollectors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyCollectorForm);
  const [saving, setSaving] = useState(false);

  const [assignedModalCollector, setAssignedModalCollector] = useState(null);
  const [assignedRequests, setAssignedRequests] = useState([]);
  const [loadingAssigned, setLoadingAssigned] = useState(false);

  const loadCollectors = useCallback(async () => {
    try {
      setLoading(true);
      const data = await userService.getAll({ role: 'collector', search });
      setCollectors(data.users || []);
    } catch {
      showToast('Failed to load collectors.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadCollectors, 200);
    return () => clearTimeout(timer);
  }, [loadCollectors]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyCollectorForm);
    setFormOpen(true);
  };

  const openEditModal = (col) => {
    setEditingId(col._id);
    setFormData({
      name: col.name || '',
      email: col.email || '',
      phone: col.phone || '',
      password: '',
      address: col.address || '',
      vehicleNumber: col.vehicleNumber || '',
      assignedZone: col.assignedZone || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      showToast('Name, email, and phone are required.', 'error');
      return;
    }
    if (!editingId && formData.password.length < 6) {
      showToast('Password must be at least 6 characters for new collectors.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        await userService.update(editingId, payload);
        showToast('Collector updated successfully.', 'success');
      } else {
        await userService.create({ ...formData, role: 'collector' });
        showToast('Collector added successfully.', 'success');
      }
      setFormOpen(false);
      loadCollectors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save collector.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (col) => {
    try {
      await userService.update(col._id, { isActive: !col.isActive });
      showToast(
        `Collector ${col.name} ${!col.isActive ? 'activated' : 'deactivated'}.`,
        'success'
      );
      loadCollectors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleViewAssigned = async (col) => {
    setAssignedModalCollector(col);
    setLoadingAssigned(true);
    try {
      const data = await userService.getById(col._id);
      setAssignedRequests(data.requests || []);
    } catch {
      showToast('Failed to load assigned pickups.', 'error');
    } finally {
      setLoadingAssigned(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Manage Collectors</h2>
          <p>Add waste collection staff, edit vehicle/zone assignments, and track workloads.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Collector
        </button>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search collector by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading collectors..." />
        ) : collectors.length === 0 ? (
          <EmptyState
            title="No collectors found"
            description="Add a waste collector to assign doorstep pickups."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
                Add Collector
              </button>
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Collector</th>
                  <th>Contact</th>
                  <th>Vehicle &amp; Zone</th>
                  <th>Assigned / Completed</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {collectors.map((col) => (
                  <tr key={col._id}>
                    <td>
                      <strong>{col.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {col.email}
                      </div>
                    </td>
                    <td>{col.phone}</td>
                    <td>
                      <div>{col.vehicleNumber || '—'}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {col.assignedZone || 'Unassigned Zone'}
                      </small>
                    </td>
                    <td>
                      <span className="badge badge-indigo">
                        {col.stats?.totalAssigned || 0} total
                      </span>{' '}
                      <span className="badge badge-green">
                        {col.stats?.completedCount || 0} done
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${col.isActive ? 'badge-green' : 'badge-red'}`}
                      >
                        {col.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleViewAssigned(col)}
                        >
                          <ClipboardList size={14} /> Requests
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-green"
                          onClick={() => openEditModal(col)}
                        >
                          <Edit size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            col.isActive ? 'btn-outline-danger' : 'btn-outline-green'
                          }`}
                          onClick={() => handleToggleActive(col)}
                        >
                          {col.isActive ? (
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

      {/* Add / Edit Collector Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Collector' : 'Add New Collector'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="collector-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Collector'}
            </button>
          </>
        }
      >
        <form id="collector-form" onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="req">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Email <span className="req">*</span>
            </label>
            <input
              type="email"
              className="form-control"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Phone <span className="req">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Password {!editingId && <span className="req">*</span>}
            </label>
            <input
              type="password"
              className="form-control"
              placeholder={editingId ? 'Leave blank to keep current' : 'Min 6 characters'}
              value={formData.password}
              onChange={(e) =>
                setFormData((p) => ({ ...p, password: e.target.value }))
              }
              required={!editingId}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Vehicle Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., KA-01-SW-4410"
              value={formData.vehicleNumber}
              onChange={(e) =>
                setFormData((p) => ({ ...p, vehicleNumber: e.target.value }))
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label">Assigned Zone</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., North & Central Zone"
              value={formData.assignedZone}
              onChange={(e) =>
                setFormData((p) => ({ ...p, assignedZone: e.target.value }))
              }
            />
          </div>
          <div className="form-group full-width">
            <label className="form-label">Depot / Base Address</label>
            <input
              type="text"
              className="form-control"
              value={formData.address}
              onChange={(e) =>
                setFormData((p) => ({ ...p, address: e.target.value }))
              }
            />
          </div>
        </form>
      </Modal>

      {/* Assigned Requests Modal */}
      <Modal
        isOpen={Boolean(assignedModalCollector)}
        onClose={() => setAssignedModalCollector(null)}
        title={`Assigned Pickups — ${assignedModalCollector?.name || ''}`}
        size="lg"
      >
        {loadingAssigned ? (
          <LoadingSpinner message="Loading assigned pickups..." />
        ) : assignedRequests.length === 0 ? (
          <EmptyState
            title="No assigned requests"
            description="This collector currently has no assigned pickups."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Citizen</th>
                  <th>Waste &amp; Qty</th>
                  <th>Pickup Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {assignedRequests.map((reqItem) => (
                  <tr key={reqItem._id}>
                    <td>
                      <strong>{reqItem.requestId}</strong>
                    </td>
                    <td>{reqItem.user?.name || '—'}</td>
                    <td>
                      {reqItem.wasteType} ({reqItem.quantity})
                    </td>
                    <td>{formatDate(reqItem.scheduledDate || reqItem.preferredDate)}</td>
                    <td>
                      <StatusBadge status={reqItem.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageCollectorsPage;
