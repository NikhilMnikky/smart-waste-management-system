import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, Truck } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { formatDate } from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import TrackingTimeline from '../../components/TrackingTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const TrackRequestPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(id || '');
  const [request, setRequest] = useState(null);
  const [history, setHistory] = useState([]);
  const [myRecent, setMyRecent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRequest = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const data = await requestService.getById(targetId.trim());
      setRequest(data.request);
      setHistory(data.statusHistory || []);
    } catch (err) {
      setRequest(null);
      setHistory([]);
      setError(err.response?.data?.message || 'Request not found.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      setQueryId(id);
      fetchRequest(id);
    } else {
      requestService
        .getMy({ sort: 'newest' })
        .then((data) => {
          const list = data.requests || [];
          setMyRecent(list.slice(0, 5));
          if (list.length > 0) {
            setQueryId(list[0].requestId);
            fetchRequest(list[0].requestId);
          }
        })
        .catch(() => {});
    }
  }, [id, fetchRequest]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    navigate(`/citizen/track/${queryId.trim()}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Track Waste Request</h2>
          <p>Enter your Request ID to view the live status timeline and collector details.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearch} className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Enter Request ID (e.g., SWM-2026-1003)"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <MapPin size={16} /> Track Status
          </button>
        </form>

        {myRecent.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Recent IDs:
            </span>
            {myRecent.map((item) => (
              <button
                key={item._id}
                type="button"
                className="btn btn-sm btn-outline-green"
                onClick={() => navigate(`/citizen/track/${item.requestId}`)}
              >
                {item.requestId}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner message="Fetching tracking status..." />
      ) : !request ? (
        <div className="card">
          <EmptyState
            icon={MapPin}
            title="Select or enter a Request ID"
            description="Search for a Request ID above to see its step-by-step collection timeline."
          />
        </div>
      ) : (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">{request.requestId}</h3>
                <small style={{ color: 'var(--text-muted)' }}>
                  Requested on {formatDate(request.createdAt)}
                </small>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <StatusBadge status={request.status} />
                <PriorityBadge priority={request.priority} />
              </div>
            </div>

            <div className="detail-list">
              <div className="detail-item">
                <label>Waste Type</label>
                <span>{request.wasteType}</span>
              </div>
              <div className="detail-item">
                <label>Quantity</label>
                <span>{request.quantity}</span>
              </div>
              <div className="detail-item">
                <label>Preferred Pickup Date</label>
                <span>{formatDate(request.preferredDate)}</span>
              </div>
              <div className="detail-item">
                <label>Preferred Time</label>
                <span>{request.preferredTime}</span>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <label>Pickup Address</label>
                <span>{request.address}</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                padding: 14,
                borderRadius: 10,
                background: 'var(--primary-soft)',
                border: '1px solid #bbf7d0',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 700,
                  color: 'var(--primary-darker)',
                  marginBottom: 6,
                }}
              >
                <Truck size={16} /> Assigned Collector
              </div>
              {request.assignedCollector ? (
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <div>
                    <strong>{request.assignedCollector.name}</strong> •{' '}
                    {request.assignedCollector.phone}
                  </div>
                  {request.assignedCollector.vehicleNumber && (
                    <div>Vehicle: {request.assignedCollector.vehicleNumber}</div>
                  )}
                </div>
              ) : (
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  A collector has not been assigned to this request yet.
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Visual Status Timeline</h3>
            </div>
            <TrackingTimeline currentStatus={request.status} statusHistory={history} />
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackRequestPage;
