import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Upload, CheckCircle2, MapPin, ClipboardList } from 'lucide-react';
import { requestService } from '../../services/requestService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { WASTE_TYPES, TIME_SLOTS } from '../../utils/constants';

const CreateRequestPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    wasteType: 'Organic',
    quantity: '',
    address: user?.address || '',
    landmark: '',
    preferredDate: today,
    preferredTime: TIME_SLOTS[0],
    description: '',
    priority: 'Normal',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setPreviewUrl('');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5 MB.', 'error');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.wasteType) nextErrors.wasteType = 'Please select a waste type.';
    if (!formData.quantity.trim()) nextErrors.quantity = 'Approximate quantity is required.';
    if (!formData.address.trim()) nextErrors.address = 'Pickup address is required.';
    if (!formData.preferredDate) nextErrors.preferredDate = 'Preferred date is required.';
    if (!formData.preferredTime) nextErrors.preferredTime = 'Preferred time slot is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, val]) => payload.append(key, val));
      if (imageFile) {
        payload.append('image', imageFile);
      }

      const data = await requestService.create(payload);
      setCreatedRequest(data.request);
      showToast(`Request ${data.request.requestId} submitted!`, 'success');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to submit waste collection request.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (createdRequest) {
    return (
      <div className="card" style={{ maxWidth: 640, margin: '20px auto', textAlign: 'center', padding: 36 }}>
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: '50%',
            background: 'var(--primary-light)',
            color: 'var(--primary-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <CheckCircle2 size={36} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Request Submitted Successfully!</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
          Your waste collection request has been registered and is now pending admin review.
        </p>

        <div
          style={{
            margin: '22px auto',
            padding: '14px 20px',
            borderRadius: 12,
            background: 'var(--primary-soft)',
            border: '1px dashed var(--primary)',
            display: 'inline-block',
          }}
        >
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            UNIQUE REQUEST ID
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-darker)' }}>
            {createdRequest.requestId}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(`/citizen/track/${createdRequest.requestId}`)}
          >
            <MapPin size={16} /> Track Request
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/citizen/my-requests')}
          >
            <ClipboardList size={16} /> My Requests
          </button>
          <button
            type="button"
            className="btn btn-outline-green"
            onClick={() => {
              setCreatedRequest(null);
              setFormData((prev) => ({
                ...prev,
                quantity: '',
                landmark: '',
                description: '',
              }));
              setImageFile(null);
              setPreviewUrl('');
            }}
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Create Waste Collection Request</h2>
          <p>Provide pickup location, waste category, and preferred collection slot.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 880 }}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Waste Type <span className="req">*</span>
            </label>
            <select
              name="wasteType"
              className="form-control"
              value={formData.wasteType}
              onChange={handleChange}
            >
              {WASTE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.wasteType && <span className="form-error">{errors.wasteType}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Approximate Quantity <span className="req">*</span>
            </label>
            <input
              name="quantity"
              type="text"
              className="form-control"
              placeholder="e.g., 10 kg or 3 bags"
              value={formData.quantity}
              onChange={handleChange}
            />
            {errors.quantity && <span className="form-error">{errors.quantity}</span>}
          </div>

          <div className="form-group full-width">
            <label className="form-label">
              Pickup Address <span className="req">*</span>
            </label>
            <textarea
              name="address"
              rows={2}
              className="form-control"
              placeholder="Enter complete pickup address"
              value={formData.address}
              onChange={handleChange}
            />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Landmark</label>
            <input
              name="landmark"
              type="text"
              className="form-control"
              placeholder="e.g., Near Central Park Gate"
              value={formData.landmark}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Priority <span className="req">*</span>
            </label>
            <select
              name="priority"
              className="form-control"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Normal">Normal</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Preferred Pickup Date <span className="req">*</span>
            </label>
            <input
              name="preferredDate"
              type="date"
              min={today}
              className="form-control"
              value={formData.preferredDate}
              onChange={handleChange}
            />
            {errors.preferredDate && (
              <span className="form-error">{errors.preferredDate}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Preferred Pickup Time <span className="req">*</span>
            </label>
            <select
              name="preferredTime"
              className="form-control"
              value={formData.preferredTime}
              onChange={handleChange}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            {errors.preferredTime && (
              <span className="form-error">{errors.preferredTime}</span>
            )}
          </div>

          <div className="form-group full-width">
            <label className="form-label">Description / Handling Notes</label>
            <textarea
              name="description"
              rows={3}
              className="form-control"
              placeholder="Describe the waste items or special instructions for the collector..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Optional Image Upload</label>
            <label
              style={{
                border: '1.5px dashed var(--border)',
                borderRadius: 10,
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
                background: 'var(--bg-main)',
              }}
            >
              <Upload size={20} color="var(--primary)" />
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {imageFile ? imageFile.name : 'Click to upload a waste photo (PNG, JPG, WebP up to 5MB)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  marginTop: 10,
                  maxHeight: 180,
                  width: 'auto',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  objectFit: 'cover',
                }}
              />
            )}
          </div>

          <div
            className="form-group full-width"
            style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/citizen/dashboard')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              <Send size={17} />
              <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequestPage;
