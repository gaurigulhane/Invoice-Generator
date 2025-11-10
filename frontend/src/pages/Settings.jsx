import { useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const Settings = () => {
  const { user, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    companyName: user?.companyName || '',
    address: user?.address || '',
    phone: user?.phone || '',
    logoUrl: user?.logoUrl || '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      setError('');
      setMessage('');
      const payload = { ...formData };
      if (!payload.password) {
        delete payload.password;
      }
      await api.put('/auth/me', payload);
      setMessage('Profile updated successfully.');
      setFormData((prev) => ({ ...prev, password: '' }));
      refreshProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <header className="section-header">
        <div>
          <h2>Account Settings</h2>
          <p className="section-subtitle">Update your profile and company details.</p>
        </div>
      </header>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>Name</span>
            <input name="name" value={formData.name} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Company Name</span>
            <input name="companyName" value={formData.companyName} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Address</span>
            <input name="address" value={formData.address} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Phone</span>
            <input name="phone" value={formData.phone} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Logo URL</span>
            <input name="logoUrl" value={formData.logoUrl} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Change Password</span>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Leave blank to keep current password" />
          </label>
        </div>

        {message && <div className="form-alert form-alert--success">{message}</div>}
        {error && <div className="form-alert form-alert--error">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;

