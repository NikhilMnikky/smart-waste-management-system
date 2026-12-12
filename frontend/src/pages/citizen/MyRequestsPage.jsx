import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Eye, MapPin, Ban, PlusCircle } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { useToast } from '../../hooks/useToast';
import { WASTE_TYPES, REQUEST_STATUSES, formatDate } from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';

const MyRequestsPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    wasteType: '',
    sort: 'newest',
  });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      const data = await requestService.getMy(filters);
      setRequests(data.requests || []);
    } catch {
      showToast('Failed to fetch your requests.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadRequests, 200);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await requestService.cancel(cancelTarget._id, 'Cancelled by citizen from My Requests.');
      showToast(`Request ${cancelTarget.requestId} cancelled.`, 'success');
      setCancelTarget(null);
      loadRequests();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to cancel request.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>My Waste Collection Requests</h2>
          <p>Search, filter, track, or cancel your submitted pickup requests.</p>
        </div>
        <Link to="/citizen/create-request" className="btn btn-primary">
          <PlusCircle size={18} /> New Request
        </Link>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by Request ID, address, waste type..."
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
            {WASTE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="preferredDate">Preferred Date</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading your requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No matching requests"
            description="No waste collection requests matched your current filters."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Waste Type</th>
                  <th>Quantity</th>
                  <th>Address</th>
                  <th>Preferred Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((reqItem) => {
                  const cancellable = ![
                    'Collected',
                    'Completed',
                    'Rejected',
                    'Cancelled',
                  ].includes(reqItem.status);

                  return (
                    <tr key={reqItem._id}>
                      <td>
                        <strong>{reqItem.requestId}</strong>
                      </td>
                      <td>{reqItem.wasteType}</td>
                      <td>{reqItem.quantity}</td>
                      <td style={{ maxWidth: 220 }}>{reqItem.address}</td>
                      <td>
                        <div>{formatDate(reqItem.preferredDate)}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {reqItem.preferredTime}
                        </small>
                      </td>
                      <td>
                        <PriorityBadge priority={reqItem.priority} />
                      </td>
                      <td>
                        <StatusBadge status={reqItem.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => navigate(`/citizen/requests/${reqItem._id}`)}
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-green"
                            onClick={() =>
                              navigate(`/citizen/track/${reqItem.requestId}`)
                            }
                          >
                            <MapPin size={14} /> Track
                          </button>
                          {cancellable && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => setCancelTarget(reqItem)}
                            >
                              <Ban size={14} /> Cancel
                            </button>
                          )}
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

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        loading={cancelling}
        title="Cancel Waste Request"
        message={`Do you want to cancel request ${cancelTarget?.requestId}? This action cannot be undone.`}
        confirmText="Cancel Request"
      />
    </div>
  );
};

export default MyRequestsPage;
