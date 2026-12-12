import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  Check,
  XCircle,
  UserPlus,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { userService } from '../../services/userService';
import { useToast } from '../../hooks/useToast';
import {
  WASTE_TYPES,
  REQUEST_STATUSES,
  TIME_SLOTS,
  formatDate,
} from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';

const ManageRequestsPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    wasteType: '',
    priority: '',
  });

  // Modal states
  const [activeModal, setActiveModal] = useState(null); // 'reject' | 'assign' | 'schedule' | 'status'
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedCollectorId, setSelectedCollectorId] = useState('');
  const [scheduleForm, setScheduleForm] = useState({
    scheduledDate: '',
    scheduledTime: TIME_SLOTS[0],
  });
  const [newStatus, setNewStatus] = useState('Pending');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [reqData, colData] = await Promise.all([
        requestService.getAll(filters),
        userService.getAll({ role: 'collector', isActive: 'true' }),
      ]);
      setRequests(reqData.requests || []);
      setCollectors(colData.users || []);
    } catch {
      showToast('Failed to load collection requests.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const closeModal = () => {
    setActiveModal(null);
    setSelectedReq(null);
    setRejectReason('');
    setSelectedCollectorId('');
    setStatusRemarks('');
  };

  const handleApprove = async (reqItem) => {
    try {
      await requestService.approve(reqItem._id, 'Approved by administrator.');
      showToast(`Request ${reqItem.requestId} approved.`, 'success');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Approval failed.', 'error');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      showToast('Please provide a reason for rejection.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await requestService.reject(selectedReq._id, rejectReason.trim());
      showToast(`Request ${selectedReq.requestId} rejected.`, 'info');
      closeModal();
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Rejection failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCollectorId) {
      showToast('Please select a collector.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await requestService.assignCollector(selectedReq._id, selectedCollectorId);
      showToast('Collector assigned successfully.', 'success');
      closeModal();
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to assign collector.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleForm.scheduledDate || !scheduleForm.scheduledTime) {
      showToast('Please select pickup date and time.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await requestService.schedulePickup(selectedReq._id, scheduleForm);
      showToast('Pickup scheduled successfully.', 'success');
      closeModal();
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Scheduling failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await requestService.updateStatus(
        selectedReq._id,
        newStatus,
        statusRemarks.trim()
      );
      showToast(`Status updated to '${newStatus}'.`, 'success');
      closeModal();
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Manage Collection Requests</h2>
          <p>Review, approve, reject, assign collectors, and schedule doorstep pickups.</p>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search Request ID, citizen name, address..."
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
            />
          </div>

          <select
            className="form-control filter-select"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="">All Statuses</option>
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={filters.wasteType}
            onChange={(e) =>
              setFilters((f) => ({ ...f, wasteType: e.target.value }))
            }
          >
            <option value="">All Waste Types</option>
            {WASTE_TYPES.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={filters.priority}
            onChange={(e) =>
              setFilters((f) => ({ ...f, priority: e.target.value }))
            }
          >
            <option value="">All Priorities</option>
            <option value="Normal">Normal</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No collection requests found"
            description="No requests match your current search or filters."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Citizen</th>
                  <th>Waste &amp; Qty</th>
                  <th>Preferred Date</th>
                  <th>Collector</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((item) => {
                  const isClosed = ['Completed', 'Cancelled', 'Rejected'].includes(
                    item.status
                  );

                  return (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.requestId}</strong>
                      </td>
                      <td>
                        <div>{item.user?.name || '—'}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {item.user?.phone}
                        </small>
                      </td>
                      <td>
                        <div>{item.wasteType}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {item.quantity}
                        </small>
                      </td>
                      <td>
                        <div>{formatDate(item.preferredDate)}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {item.preferredTime}
                        </small>
                      </td>
                      <td>{item.assignedCollector?.name || 'Unassigned'}</td>
                      <td>
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            title="View Details"
                            onClick={() => navigate(`/admin/requests/${item._id}`)}
                          >
                            <Eye size={14} />
                          </button>

                          {item.status === 'Pending' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-green"
                              title="Approve"
                              onClick={() => handleApprove(item)}
                            >
                              <Check size={14} /> Approve
                            </button>
                          )}

                          {!isClosed && item.status !== 'Collected' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                title="Assign Collector"
                                onClick={() => {
                                  setSelectedReq(item);
                                  setSelectedCollectorId(
                                    item.assignedCollector?._id || ''
                                  );
                                  setActiveModal('assign');
                                }}
                              >
                                <UserPlus size={14} /> Assign
                              </button>

                              {item.assignedCollector && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-secondary"
                                  title="Schedule Pickup"
                                  onClick={() => {
                                    setSelectedReq(item);
                                    const d = (
                                      item.scheduledDate || item.preferredDate
                                    )
                                      ?.toString()
                                      .slice(0, 10);
                                    setScheduleForm({
                                      scheduledDate: d || '',
                                      scheduledTime:
                                        item.scheduledTime || item.preferredTime,
                                    });
                                    setActiveModal('schedule');
                                  }}
                                >
                                  <Calendar size={14} /> Schedule
                                </button>
                              )}

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Reject"
                                onClick={() => {
                                  setSelectedReq(item);
                                  setActiveModal('reject');
                                }}
                              >
                                <XCircle size={14} />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            title="Change Status"
                            onClick={() => {
                              setSelectedReq(item);
                              setNewStatus(item.status);
                              setActiveModal('status');
                            }}
                          >
                            <RefreshCw size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={activeModal === 'reject'}
        onClose={closeModal}
        title={`Reject Request ${selectedReq?.requestId || ''}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="submit"
              form="reject-form"
              className="btn btn-danger"
              disabled={submitting}
            >
              {submitting ? 'Rejecting...' : 'Confirm Reject'}
            </button>
          </>
        }
      >
        <form id="reject-form" onSubmit={handleRejectSubmit}>
          <div className="form-group">
            <label className="form-label">
              Reason for Rejection <span className="req">*</span>
            </label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Explain why this request cannot be fulfilled..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Assign Collector Modal */}
      <Modal
        isOpen={activeModal === 'assign'}
        onClose={closeModal}
        title={`Assign Collector — ${selectedReq?.requestId || ''}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="submit"
              form="assign-form"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Assigning...' : 'Assign Collector'}
            </button>
          </>
        }
      >
        <form id="assign-form" onSubmit={handleAssignSubmit}>
          <div className="form-group">
            <label className="form-label">
              Select Active Collector <span className="req">*</span>
            </label>
            <select
              className="form-control"
              value={selectedCollectorId}
              onChange={(e) => setSelectedCollectorId(e.target.value)}
              required
            >
              <option value="">-- Choose a Collector --</option>
              {collectors.map((col) => (
                <option key={col._id} value={col._id}>
                  {col.name} ({col.assignedZone || 'General Zone'} •{' '}
                  {col.stats?.activeAssigned || 0} active)
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Schedule Pickup Modal */}
      <Modal
        isOpen={activeModal === 'schedule'}
        onClose={closeModal}
        title={`Schedule Pickup — ${selectedReq?.requestId || ''}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="submit"
              form="schedule-form"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Confirm Schedule'}
            </button>
          </>
        }
      >
        <form id="schedule-form" onSubmit={handleScheduleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Pickup Date <span className="req">*</span>
            </label>
            <input
              type="date"
              className="form-control"
              value={scheduleForm.scheduledDate}
              onChange={(e) =>
                setScheduleForm((p) => ({ ...p, scheduledDate: e.target.value }))
              }
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Time Slot <span className="req">*</span>
            </label>
            <select
              className="form-control"
              value={scheduleForm.scheduledTime}
              onChange={(e) =>
                setScheduleForm((p) => ({ ...p, scheduledTime: e.target.value }))
              }
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Direct Status Change Modal */}
      <Modal
        isOpen={activeModal === 'status'}
        onClose={closeModal}
        title={`Update Status — ${selectedReq?.requestId || ''}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="submit"
              form="status-form"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update Status'}
            </button>
          </>
        }
      >
        <form
          id="status-form"
          onSubmit={handleStatusSubmit}
          className="form-grid"
          style={{ gridTemplateColumns: '1fr' }}
        >
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select
              className="form-control"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              {REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Remarks (Optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Status update note..."
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageRequestsPage;
