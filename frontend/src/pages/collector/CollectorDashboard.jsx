import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, CalendarClock, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/constants';
import StatCard from '../../components/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const CollectorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    assignedTotal: 0,
    todaysPickups: 0,
    completedPickups: 0,
    pendingPickups: 0,
  });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await requestService.getCollectorRequests({ sort: 'preferredDate' });
        setSummary(data.summary || {});
        setRequests(data.requests || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load collector dashboard.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading collector dashboard..." />;

  const activePickups = requests.filter((r) => r.status !== 'Completed');

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Collector Dashboard</h2>
          <p>
            Welcome, {user?.name}{' '}
            {user?.vehicleNumber ? `• Vehicle: ${user.vehicleNumber}` : ''}
          </p>
        </div>
        <Link to="/collector/requests" className="btn btn-primary">
          <Truck size={18} /> View All Assigned Pickups
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard
          title="Assigned Requests"
          value={summary.assignedTotal || 0}
          subtitle="Total pickups assigned to you"
          icon={Truck}
          colorClass="stat-blue"
        />
        <StatCard
          title="Today's Pickups"
          value={summary.todaysPickups || 0}
          subtitle="Scheduled for today"
          icon={CalendarClock}
          colorClass="stat-purple"
        />
        <StatCard
          title="Pending Pickups"
          value={summary.pendingPickups || 0}
          subtitle="Assigned, scheduled, or collected"
          icon={Clock}
          colorClass="stat-amber"
        />
        <StatCard
          title="Completed Pickups"
          value={summary.completedPickups || 0}
          subtitle="Successfully closed"
          icon={CheckCircle2}
          colorClass="stat-green"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Active Pickup Queue</h3>
          <Link to="/collector/requests" className="btn btn-sm btn-secondary">
            Full List
          </Link>
        </div>

        {activePickups.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All caught up!"
            description="You have no pending pickups right now."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Citizen</th>
                  <th>Waste &amp; Qty</th>
                  <th>Address</th>
                  <th>Pickup Slot</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activePickups.slice(0, 6).map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.requestId}</strong>
                    </td>
                    <td>
                      <div>{item.user?.name}</div>
                      <small style={{ color: 'var(--text-muted)' }}>
                        {item.user?.phone}
                      </small>
                    </td>
                    <td>
                      {item.wasteType} ({item.quantity})
                    </td>
                    <td style={{ maxWidth: 220 }}>{item.address}</td>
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
                        Manage <ArrowRight size={14} />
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

export default CollectorDashboard;
