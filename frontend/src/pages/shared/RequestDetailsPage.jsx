import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Truck, Ban } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { getImageUrl } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge';
import TrackingTimeline from '../../components/TrackingTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';

const RequestDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [request, setRequest] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await requestService.getById(id);
      setRequest(data.request);
      setHistory(data.statusHistory || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load request details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await requestService.cancel(request._id, 'Cancelled by citizen.');
      showToast('Request cancelled successfully.', 'success');
      setCancelOpen(false);
      loadDetails();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel request.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading request details..." />;

  if (error || !request) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || 'Request not found.'}</div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const canCancel =
    user?.role === 'citizen' &&
    !['Collected', 'Completed', 'Rejected', 'Cancelled'].includes(request.status);

  return (
    <div>
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => navigate(-1)}
            style={{ marginBottom: 10 }}
          >
            <ArrowLeft size={15} /> Back
          </button>
          <h2>Request {request.requestId}</h2>
          <p>Submitted on {formatDate(request.createdAt)}</p>
        </div>

        <div className="table-actions">
          <StatusBadge status={request.status} />
          <PriorityBadge priority={request.priority} />
          {user?.role === 'citizen' && (
            <button
              type="button"
              className="btn btn-outline-green"
              onClick={() => navigate(`/citizen/track/${request.requestId}`)}
            >
              <MapPin size={16} /> Track Live
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => setCancelOpen(true)}
            >
              <Ban size={16} /> Cancel Request
            </button>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Waste Pickup Details</h3>
            </div>
            <div className="detail-list">
              <div className="detail-item">
                <label>Waste Type</label>
                <span>{request.wasteType}</span>
              </div>
              <div className="detail-item">
                <label>Approximate Quantity</label>
                <span>{request.quantity}</span>
              </div>
              <div className="detail-item">
                <label>Preferred Pickup Date</label>
                <span>{formatDate(request.preferredDate)}</span>
              </div>
              <div className="detail-item">
                <label>Preferred Time Slot</label>
                <span>{request.preferredTime}</span>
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
                  <label>Description</label>
                  <p>{request.description}</p>
                </div>
              )}
              {request.scheduledDate && (
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <label>Scheduled Pickup Slot</label>
                  <span>
                    {formatDate(request.scheduledDate)} ({request.scheduledTime})
                  </span>
                </div>
              )}
              {request.rejectionReason && (
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <label>Rejection Reason</label>
                  <p style={{ color: 'var(--danger)' }}>{request.rejectionReason}</p>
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
                  Uploaded Waste Photo
                </label>
                <img
                  src={getImageUrl(request.image)}
                  alt="Waste item"
                  className="request-thumb"
                />
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Truck size={18} color="var(--primary)" />
                <span>Citizen &amp; Collector Info</span>
              </h3>
            </div>
            <div className="detail-list">
              <div className="detail-item">
                <label>Citizen Name</label>
                <span>{request.user?.name || '—'}</span>
              </div>
              <div className="detail-item">
                <label>Citizen Phone</label>
                <span>{request.user?.phone || '—'}</span>
              </div>
              <div className="detail-item">
                <label>Assigned Collector</label>
                <span>{request.assignedCollector?.name || 'Not assigned yet'}</span>
              </div>
              <div className="detail-item">
                <label>Collector Phone</label>
                <span>{request.assignedCollector?.phone || '—'}</span>
              </div>
              {request.assignedCollector?.vehicleNumber && (
                <div className="detail-item">
                  <label>Vehicle Number</label>
                  <span>{request.assignedCollector.vehicleNumber}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Request Tracking Timeline</h3>
          </div>
          <TrackingTimeline currentStatus={request.status} statusHistory={history} />
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Collection Request"
        message={`Are you sure you want to cancel request ${request.requestId}?`}
        confirmText="Yes, Cancel Request"
      />
    </div>
  );
};

export default RequestDetailsPage;
