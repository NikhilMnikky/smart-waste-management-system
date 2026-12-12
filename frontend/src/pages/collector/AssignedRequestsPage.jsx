import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const COLLECTOR_STATUSES = [
  'Assigned',
  'Pickup Scheduled',
  'Collected',
  'Completed',
];

const AssignedRequestsPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sort: 'newest',
  });

  const loadAssigned = useCallback(async () => {
    try {
      setLoading(true);
      const data = await requestService.getCollectorRequests(filters);
      setRequests(data.requests || []);
    } catch {
      showToast('Failed to load assigned requests.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadAssigned, 200);
    return () => clearTimeout(timer);
  }, [loadAssigned]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Assigned Requests</h2>
          <p>View all waste collection tasks assigned to you and update pickup status.</p>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search Request ID, address, waste type..."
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
            {COLLECTOR_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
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

          <select
            className="form-control filter-select"
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
          >
            <option value="newest">Newest First</option>
            <option value="preferredDate">Pickup Date</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading assigned pickups..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No assigned pickups"
            description="No waste collection requests matched your filters."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Citizen Name</th>
                  <th>Phone</th>
                  <th>Waste Type</th>
                  <th>Quantity</th>
                  <th>Address</th>
                  <th>Pickup Date/Time</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.requestId}</strong>
                    </td>
                    <td>{item.user?.name || '—'}</td>
                    <td>{item.user?.phone || '—'}</td>
                    <td>{item.wasteType}</td>
                    <td>{item.quantity}</td>
                    <td style={{ maxWidth: 210 }}>{item.address}</td>
                    <td>
                      <div>{formatDate(item.scheduledDate || item.preferredDate)}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {item.scheduledTime || item.preferredTime}
                      </small>
                    </td>
                    <td>
                      <PriorityBadge priority={item.priority} />
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => navigate(`/collector/pickup/${item._id}`)}
                      >
                        <Eye size={14} /> Pickup Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignedRequestsPage;
