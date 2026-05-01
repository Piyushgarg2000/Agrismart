import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const Profile = () => {
    const { user, setUser, showToast } = useAppContext();
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        location: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                phone: user.phone || '',
                location: user.location || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await fetchApi('/auth/profile', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            if (data.success) {
                showToast('Profile updated successfully! ✅');
                // Update local context
                setUser({ ...user, ...formData });
            }
        } catch (err) {
            showToast(err.message || 'Failed to update profile', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar activePage="profile" />
            <main className="dash-content">
                <div className="dash-header">
                    <h2>Account Profile 👤</h2>
                    <p>Manage your personal information and contact details.</p>
                </div>

                <div className="card" style={{ maxWidth: '600px' }}>
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="two-col">
                            <div className="form-group">
                                <label>First Name</label>
                                <input
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={user?.email || ''}
                                disabled
                                style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                            />
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '4px' }}>
                                Email cannot be changed as it is used for login.
                            </p>
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Location / Region</label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Account Role</label>
                            <div className="badge badge-green" style={{ alignSelf: 'flex-start', padding: '10px 20px', fontSize: '0.9rem' }}>
                                {user?.role?.toUpperCase()}
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            style={{ marginTop: '20px', justifyContent: 'center' }}
                            disabled={loading}
                        >
                            {loading ? 'Saving Changes...' : 'Save Profile Changes'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default Profile;
