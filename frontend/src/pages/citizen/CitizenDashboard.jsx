import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Truck,
  CheckCircle2,
  PlusCircle,
  Eye,
  MapPin,
} from 'lucide-react';
import { requestService } from '../../services/requestService';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/constants';
import StatCard from '../../components/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    assigned: 0,
    completed: 0,
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const data = await requestService.getMy({ sort: 'newest' });
        setSummary(data.summary || { total: 0, pending: 0, assigned: 0, completed: 0 });
        setRecentRequests((data.requests || []).slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome, {user?.name}</h2>
          <p>Submit waste pickup requests and track collection progress in real time.</p>
        </div>
        <Link to="/citizen/create-request" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Collection Request</span>
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard
          title="Total Requests"
          value={summary.total}
          subtitle="All submitted requests"
          icon={ClipboardList}
          colorClass="stat-blue"
        />
        <StatCard
          title="Pending Requests"
          value={summary.pending}
          subtitle="Awaiting approval or assignment"
          icon={Clock}
          colorClass="stat-amber"
        />
        <StatCard
          title="Assigned / Active"
          value={summary.assigned}
          subtitle="In pickup pipeline"
          icon={Truck}
          colorClass="stat-purple"
        />
        <StatCard
          title="Completed Requests"
          value={summary.completed}
          subtitle="Successfully collected"
          icon={CheckCircle2}
          colorClass="stat-green"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Collection Requests</h3>
          <Link to="/citizen/my-requests" className="btn btn-sm btn-secondary">
            View All Requests
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <EmptyState
            title="No collection requests yet"
            description="Schedule your first doorstep waste pickup to get started."
            action={
              <Link to="/citizen/create-request" className="btn btn-primary btn-sm">
                Create Request
              </Link>
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Waste Type</th>
                  <th>Quantity</th>
                  <th>Preferred Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((reqItem) => (
                  <tr key={reqItem._id}>
                    <td>
                      <strong>{reqItem.requestId}</strong>
                    </td>
                    <td>{reqItem.wasteType}</td>
                    <td>{reqItem.quantity}</td>
                    <td>{formatDate(reqItem.preferredDate)}</td>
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
                          <Eye size={14} /> Details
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
                      </div>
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

export default CitizenDashboard;
