import React, { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, updateUserProfile } from '../api';
import { User, Mail, Calendar } from 'lucide-react';

function Profile({ token, user, setUser }) {
  const [formData, setFormData] = useState({
    full_name: '',
    profile_picture: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchUser = useCallback(async () => {
    try {
      const response = await getCurrentUser(token);
      setUser(response.data);
      setFormData({
        full_name: response.data.full_name || '',
        profile_picture: response.data.profile_picture || '',
      });
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  }, [token, setUser]);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        profile_picture: user.profile_picture || '',
      });
    } else {
      fetchUser();
    }
  }, [user, fetchUser]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await updateUserProfile(token, formData);
      setUser(response.data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card-header">
          <h1 className="card-title">Profile Settings</h1>
        </div>
        <div className="card-body">
          {message.text && (
            <div className={message.type === 'success' ? 'success' : 'error'}>{message.text}</div>
          )}

          <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f7fafc', borderRadius: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <User size={20} color="#667eea" />
              <div>
                <div style={{ fontWeight: '500', color: '#2d3748' }}>Username</div>
                <div style={{ color: '#718096' }}>{user.username}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <Mail size={20} color="#667eea" />
              <div>
                <div style={{ fontWeight: '500', color: '#2d3748' }}>Email</div>
                <div style={{ color: '#718096' }}>{user.email}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Calendar size={20} color="#667eea" />
              <div>
                <div style={{ fontWeight: '500', color: '#2d3748' }}>Member Since</div>
                <div style={{ color: '#718096' }}>{new Date(user.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="full_name"
                className="form-input"
                value={formData.full_name}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Profile Picture URL</label>
              <input
                type="text"
                name="profile_picture"
                className="form-input"
                value={formData.profile_picture}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                disabled={loading}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;
