import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, PackageCheck, CheckCircle2 } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { getImageUrl } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import TrackingTimeline from '../../components/TrackingTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';

const COLLECTOR_STATUSES = [
  'Assigned',
  'Pickup Scheduled',
  'Collected',
  'Completed',
];

const PickupDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [request, setRequest] = useState(null);
  const [history, setHistory] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Assigned');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await requestService.getById(id);
      setRequest(data.request);
      setHistory(data.statusHistory || []);
      if (COLLECTOR_STATUSES.includes(data.request?.status)) {
        setSelectedStatus(data.request.status);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load pickup details.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleStatusChange = async (newStatus, defaultRemark) => {
    setUpdating(true);
    try {
      const data = await requestService.updateStatus(
        request._id,
        newStatus,
        remarks.trim() || defaultRemark
      );
      setRequest(data.request);
      setHistory(data.statusHistory || []);
      setSelectedStatus(newStatus);
      setRemarks('');
      showToast(`Status updated to '${newStatus}'.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading pickup details..." />;

  if (!request) {
    return (
      <div className="card">
        <div className="alert alert-error">Pickup request not found.</div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => navigate('/collector/requests')}
            style={{ marginBottom: 10 }}
          >
            <ArrowLeft size={15} /> Back to Assigned Requests
          </button>
          <h2>Pickup Details — {request.requestId}</h2>
          <p>Review citizen pickup information and update collection status.</p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <StatusBadge status={request.status} />
          <PriorityBadge priority={request.priority} />
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Update Collection Progress</h3>
        </div>

        <div className="form-group" style={{ marginBottom: 14 }}>
          <label className="form-label">Collector Remarks (Optional)</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g., En route to pickup address / Collected 12kg plastic..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-outline-green"
            disabled={updating || request.status === 'Completed'}
            onClick={() =>
              handleStatusChange('Pickup Scheduled', 'Collector started pickup route.')
            }
          >
            <Play size={16} /> Start Pickup
          </button>

          <button
            type="button"
            className="btn btn-primary"
            disabled={updating || request.status === 'Completed'}
            onClick={() =>
              handleStatusChange('Collected', 'Waste collected from citizen doorstep.')
            }
          >
            <PackageCheck size={16} /> Mark as Collected
          </button>

          <button
            type="button"
            className="btn btn-primary"
            style={{ background: 'var(--primary-darker)' }}
            disabled={updating || request.status === 'Completed'}
            onClick={() =>
              handleStatusChange('Completed', 'Collection processed and completed.')
            }
          >
            <CheckCircle2 size={16} /> Mark as Completed
          </button>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {COLLECTOR_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={updating}
              onClick={() => handleStatusChange(selectedStatus, '')}
            >
              Update Status
            </button>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Complete Request Information</h3>
          </div>

          <div className="detail-list">
            <div className="detail-item">
              <label>Citizen Name</label>
              <span>{request.user?.name || '—'}</span>
            </div>
            <div className="detail-item">
              <label>Phone Number</label>
              <span>{request.user?.phone || '—'}</span>
            </div>
            <div className="detail-item">
              <label>Waste Type</label>
              <span>{request.wasteType}</span>
            </div>
            <div className="detail-item">
              <label>Quantity</label>
              <span>{request.quantity}</span>
            </div>
            <div className="detail-item">
              <label>Pickup Date</label>
              <span>{formatDate(request.scheduledDate || request.preferredDate)}</span>
            </div>
            <div className="detail-item">
              <label>Pickup Time</label>
              <span>{request.scheduledTime || request.preferredTime}</span>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <label>Pickup Address</label>
              <span>{request.address}</span>
            </div>
            {request.landmark && (
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <label>Landmark</label>
                <span>{request.landmark}</span>
              </div>
            )}
            {request.description && (
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <label>Citizen Notes</label>
                <p>{request.description}</p>
              </div>
            )}
          </div>

          {request.image && (
            <div style={{ marginTop: 18 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Waste Photo
              </label>
              <img
                src={getImageUrl(request.image)}
                alt="Waste pickup"
                className="request-thumb"
              />
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Status History Timeline</h3>
          </div>
          <TrackingTimeline currentStatus={request.status} statusHistory={history} />
        </div>
      </div>
    </div>
  );
};

export default PickupDetailsPage;
