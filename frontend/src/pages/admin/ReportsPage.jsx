import React, { useState, useEffect, useCallback } from 'react';
import { BarChart3, Scale, ClipboardList, CheckCircle2 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { reportService } from '../../services/reportService';
import { useToast } from '../../hooks/useToast';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const ReportsPage = () => {
  const { showToast } = useToast();

  const [range, setRange] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [wasteTypes, setWasteTypes] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    if (range === 'custom' && (!startDate || !endDate)) {
      return;
    }
    try {
      setLoading(true);
      const params =
        range === 'custom' ? { range, startDate, endDate } : { range };
      const [dashRes, wasteRes, monthlyRes] = await Promise.all([
        reportService.getDashboard(params),
        reportService.getWasteTypes(params),
        reportService.getMonthly(params),
      ]);
      setDashboard(dashRes);
      setWasteTypes(wasteRes.distribution || []);
      setMonthly(monthlyRes.monthly || []);
    } catch {
      showToast('Failed to load reports.', 'error');
    } finally {
      setLoading(false);
    }
  }, [range, startDate, endDate, showToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const c = dashboard?.counts || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Analytics &amp; Collection Reports</h2>
          <p>Filter waste collection statistics, monthly trends, and collector performance.</p>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>Date Filter:</span>
          {[
            { id: 'all', label: 'All Time' },
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'custom', label: 'Custom Date Range' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`btn btn-sm ${
                range === opt.id ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setRange(opt.id)}
            >
              {opt.label}
            </button>
          ))}

          {range === 'custom' && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <span>to</span>
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm btn-outline-green"
                onClick={loadReports}
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Generating report..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              title="Total Requests"
              value={c.totalRequests || 0}
              subtitle="Within selected period"
              icon={ClipboardList}
              colorClass="stat-blue"
            />
            <StatCard
              title="Total Collected Waste"
              value={`${dashboard?.totalCollectedWasteKg || 0} kg`}
              subtitle="From collected & completed requests"
              icon={Scale}
              colorClass="stat-green"
            />
            <StatCard
              title="Completed Pickups"
              value={c.completedRequests || 0}
              subtitle="Successfully closed"
              icon={CheckCircle2}
              colorClass="stat-teal"
            />
            <StatCard
              title="Active Collectors"
              value={c.activeCollectors || 0}
              subtitle={`Out of ${c.totalCollectors || 0} total`}
              icon={BarChart3}
              colorClass="stat-purple"
            />
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Waste Type Statistics</h3>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Waste Type</th>
                      <th>Requests</th>
                      <th>Completed</th>
                      <th>Est. Weight (kg)</th>
                      <th>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {wasteTypes.map((wt) => (
                      <tr key={wt.wasteType}>
                        <td>
                          <strong>{wt.wasteType}</strong>
                        </td>
                        <td>{wt.count}</td>
                        <td>{wt.completed}</td>
                        <td>{wt.totalKg} kg</td>
                        <td>{wt.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Monthly Collection Statistics</h3>
              </div>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer>
                  <BarChart data={monthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="total" name="Total" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="#16a34a"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Collector Performance</h3>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Collector Name</th>
                    <th>Zone / Vehicle</th>
                    <th>Assigned</th>
                    <th>In Progress</th>
                    <th>Completed</th>
                    <th>Completion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboard?.collectorPerformance || []).map((col) => (
                    <tr key={col._id}>
                      <td>
                        <strong>{col.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {col.phone}
                        </div>
                      </td>
                      <td>
                        <div>{col.assignedZone || '—'}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          {col.vehicleNumber}
                        </small>
                      </td>
                      <td>{col.totalAssigned}</td>
                      <td>{col.inProgress}</td>
                      <td>{col.completed}</td>
                      <td>
                        <span className="badge badge-green">
                          {col.completionRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
