import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Truck,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  UserCheck,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { reportService } from '../../services/reportService';
import { formatDate } from '../../utils/constants';
import StatCard from '../../components/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const PIE_COLORS = [
  '#16a34a',
  '#0ea5e9',
  '#f59e0b',
  '#8b5cf6',
  '#14b8a6',
  '#ec4899',
  '#64748b',
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [wasteTypes, setWasteTypes] = useState([]);
  const [trend, setTrend] = useState({ monthly: [], daily: [] });
  const [trendMode, setTrendMode] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);
        const [dashRes, wasteRes, monthlyRes] = await Promise.all([
          reportService.getDashboard({ range: 'all' }),
          reportService.getWasteTypes({ range: 'all' }),
          reportService.getMonthly({ range: 'all' }),
        ]);
        setDashboard(dashRes);
        setWasteTypes(wasteRes.distribution || []);
        setTrend({
          monthly: monthlyRes.monthly || [],
          daily: monthlyRes.daily || [],
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin analytics.');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  if (loading) return <LoadingSpinner message="Loading admin analytics..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const c = dashboard?.counts || {};
  const trendData = trendMode === 'daily' ? trend.daily : trend.monthly;
  const completedVsPendingData = [
    { name: 'Pending', count: (c.pendingRequests || 0) + (c.approvedRequests || 0) },
    { name: 'Assigned', count: c.assignedRequests || 0 },
    { name: 'Collected', count: c.collectedRequests || 0 },
    { name: 'Completed', count: c.completedRequests || 0 },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Admin Overview Dashboard</h2>
          <p>System-wide waste collection metrics, analytics, and operational health.</p>
        </div>
        <div className="table-actions">
          <Link to="/admin/requests" className="btn btn-primary">
            Manage Requests
          </Link>
          <Link to="/admin/reports" className="btn btn-outline-green">
            View Reports
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Users"
          value={c.totalUsers || 0}
          subtitle="Registered citizens"
          icon={Users}
          colorClass="stat-blue"
        />
        <StatCard
          title="Total Collectors"
          value={c.totalCollectors || 0}
          subtitle={`${c.activeCollectors || 0} active`}
          icon={Truck}
          colorClass="stat-teal"
        />
        <StatCard
          title="Total Requests"
          value={c.totalRequests || 0}
          subtitle="All-time pickups"
          icon={ClipboardList}
          colorClass="stat-green"
        />
        <StatCard
          title="Pending Requests"
          value={c.pendingRequests || 0}
          subtitle="Needs review"
          icon={Clock}
          colorClass="stat-amber"
        />
        <StatCard
          title="Assigned Requests"
          value={c.assignedRequests || 0}
          subtitle="Assigned & scheduled"
          icon={UserCheck}
          colorClass="stat-purple"
        />
        <StatCard
          title="Completed Requests"
          value={c.completedRequests || 0}
          subtitle={`${dashboard?.totalCollectedWasteKg || 0} kg collected`}
          icon={CheckCircle2}
          colorClass="stat-green"
        />
        <StatCard
          title="Cancelled Requests"
          value={c.cancelledRequests || 0}
          subtitle="Cancelled by citizens"
          icon={Ban}
          colorClass="stat-gray"
        />
        <StatCard
          title="Rejected Requests"
          value={c.rejectedRequests || 0}
          subtitle="Rejected by admin"
          icon={XCircle}
          colorClass="stat-red"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Waste Collection Requests by Status</h3>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={dashboard?.statusDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Requests" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Waste Type Distribution</h3>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={wasteTypes.filter((w) => w.count > 0)}
                  dataKey="count"
                  nameKey="wasteType"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={3}
                  label={({ wasteType, percentage }) => `${wasteType} (${percentage}%)`}
                >
                  {wasteTypes.map((entry, idx) => (
                    <Cell
                      key={entry.wasteType}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              Requests Per {trendMode === 'daily' ? 'Day' : 'Month'}
            </h3>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm ${
                  trendMode === 'daily' ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setTrendMode('daily')}
              >
                Daily
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  trendMode === 'monthly' ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setTrendMode('monthly')}
              >
                Monthly
              </button>
            </div>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Total Requests"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Completed vs Pending Requests</h3>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={completedVsPendingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Requests" radius={[6, 6, 0, 0]}>
                  <Cell fill="#f59e0b" />
                  <Cell fill="#6366f1" />
                  <Cell fill="#14b8a6" />
                  <Cell fill="#16a34a" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Collection Requests</h3>
          <Link to="/admin/requests" className="btn btn-sm btn-secondary">
            Manage All
          </Link>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Citizen</th>
                <th>Waste Type</th>
                <th>Quantity</th>
                <th>Preferred Date</th>
                <th>Collector</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(dashboard?.recentRequests || []).map((reqItem) => (
                <tr key={reqItem._id}>
                  <td>
                    <strong>{reqItem.requestId}</strong>
                  </td>
                  <td>{reqItem.user?.name || '—'}</td>
                  <td>{reqItem.wasteType}</td>
                  <td>{reqItem.quantity}</td>
                  <td>{formatDate(reqItem.preferredDate)}</td>
                  <td>{reqItem.assignedCollector?.name || 'Unassigned'}</td>
                  <td>
                    <PriorityBadge priority={reqItem.priority} />
                  </td>
                  <td>
                    <StatusBadge status={reqItem.status} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => navigate(`/admin/requests/${reqItem._id}`)}
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
