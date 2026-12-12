import React, { useState } from 'react';
import { Save, KeyRound, UserCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { authService } from '../../services/authService';
import { formatDate } from '../../utils/constants';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    vehicleNumber: user?.vehicleNumber || '',
    assignedZone: user?.assignedZone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.phone.trim()) {
      showToast('Name and phone number are required.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      const data = await authService.updateProfile(profileForm);
      updateUserState(data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showToast('Please enter both current and new password.', 'error');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed successfully.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>My Profile</h2>
          <p>View and update your account details and security settings.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserCheck size={18} color="var(--primary)" />
              <span>Account Information</span>
            </h3>
            <span className="badge badge-green" style={{ textTransform: 'capitalize' }}>
              {user?.role}
            </span>
          </div>

          <form onSubmit={handleProfileSubmit} className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={user?.email || ''}
                disabled
                style={{ background: 'var(--border-light)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Full Name <span className="req">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Phone Number <span className="req">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Address</label>
              <textarea
                className="form-control"
                rows={2}
                value={profileForm.address}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, address: e.target.value }))
                }
              />
            </div>

            {user?.role === 'collector' && (
              <>
                <div className="form-group">
                  <label className="form-label">Vehicle Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.vehicleNumber}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, vehicleNumber: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Zone</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.assignedZone}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, assignedZone: e.target.value }))
                    }
                  />
                </div>
              </>
            )}

            <div className="form-group full-width" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Member since {formatDate(user?.createdAt)}
              </span>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingProfile}
              >
                <Save size={16} />
                <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <KeyRound size={18} color="var(--primary)" />
              <span>Change Password</span>
            </h3>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            className="form-grid"
            style={{ gridTemplateColumns: '1fr' }}
          >
            <div className="form-group">
              <label className="form-label">
                Current Password <span className="req">*</span>
              </label>
              <input
                type="password"
                className="form-control"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                New Password <span className="req">*</span>
              </label>
              <input
                type="password"
                className="form-control"
                placeholder="At least 6 characters"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Confirm New Password <span className="req">*</span>
              </label>
              <input
                type="password"
                className="form-control"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-outline-green"
                disabled={savingPassword}
              >
                <KeyRound size={16} />
                <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
