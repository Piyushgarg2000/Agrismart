import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const Notifications = () => {
    const { showToast, fetchUnreadCount } = useAppContext();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const data = await fetchApi('/notifications');
            if (data.success) {
                setNotifications(data.data);
            }
        } catch (err) {
            showToast('Failed to load notifications', 'error');
        } finally {
            setLoading(false);
        }
    };

const handleMarkAsRead = async (id) => {
        try {
            await fetchApi(`/notifications/${id}`, { method: 'PUT' });
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
            // Refresh unread count
            fetchUnreadCount();
        } catch (err) {
            showToast('Failed to mark as read', 'error');
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar activePage="notifications" />
            <main className="dash-content">
                <div className="dash-header">
                    <h2>Notifications 🔔</h2>
                    <p>Stay updated with your account activity and market alerts.</p>
                </div>

                <div className="card" style={{ maxWidth: '800px' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>Loading alerts...</div>
                    ) : notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
                            <h3>All caught up!</h3>
                            <p style={{ color: 'var(--text-light)' }}>You have no new notifications.</p>
                        </div>
                    ) : (
                        <div className="pending-list">
                            {notifications.map((n) => (
                                <div 
                                    key={n.id} 
                                    className="pending-item" 
                                    style={{ 
                                        opacity: n.is_read ? 0.7 : 1,
                                        borderLeft: n.is_read ? '1px solid rgba(0,0,0,0.1)' : '4px solid var(--green-med)'
                                    }}
                                >
                                    <div className="pi-icon">
                                        {n.type === 'order' ? '📦' : n.type === 'success' ? '✅' : 'ℹ️'}
                                    </div>
                                    <div className="pi-info">
                                        <div className="pi-name">{n.message}</div>
                                        <div className="pi-sub">{new Date(n.created_at).toLocaleString()}</div>
                                    </div>
                                    {!n.is_read && (
                                        <button className="btn btn-sm btn-ghost" onClick={() => handleMarkAsRead(n.id)}>
                                            Mark read
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Notifications;
