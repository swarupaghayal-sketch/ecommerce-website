import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  useEffect(() => {
    api.get('/users/me').then((res) => {
      setName(res.data.name);
      setEmail(res.data.email);
    }).catch(() => {});
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      await api.put('/users/me', { name, email });
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    try {
      await api.put('/users/me/password', { currentPassword, newPassword });
      setPassMsg('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassErr(err.response?.data?.message || 'Password change failed');
    }
  };

  if (!user) return null;

  return (
    <div className="container" style={{ padding: '30px 20px', maxWidth: 500 }}>
      <h2 style={{ marginBottom: 20 }}>My Profile</h2>

      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, marginBottom: 14 }}>Account Details</h3>
        <form onSubmit={handleProfileUpdate}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {profileErr && <p className="error-text">{profileErr}</p>}
          {profileMsg && <p style={{ color: 'var(--success)', fontSize: 13.5, marginBottom: 10 }}>{profileMsg}</p>}
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 15, marginBottom: 14 }}>Change Password</h3>
        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
          </div>
          {passErr && <p className="error-text">{passErr}</p>}
          {passMsg && <p style={{ color: 'var(--success)', fontSize: 13.5, marginBottom: 10 }}>{passMsg}</p>}
          <button type="submit" className="btn btn-outline">Update Password</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
