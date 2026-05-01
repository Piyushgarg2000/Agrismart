import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';
import { useAppContext } from '../context/AppContext';

const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 23) return 'Good Evening';
  return 'Good Night';
};

const AdminDashboard = () => {
  const { user, goTo } = useAppContext();
  const [stats, setStats] = useState({ totalUsers: 0, totalListings: 0, pendingReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState(getTimeBasedGreeting());
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));

  useEffect(() => {
    const timer = setInterval(() => {
      setGreeting(getTimeBasedGreeting());
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await fetchApi('/dashboard/admin');
        if (data.success && data.data) {
          const s = data.data.stats;
          setStats({
            totalUsers: s.totalUsers || 0,
            activeListings: s.activeListings || 0,
            pendingReviews: s.pendingListings || 0
          });
        }
      } catch (err) {
         console.error(err);
      } finally {
         setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="admin-dashboard" />
      <main className="dash-content">
        <div className="dash-header flex-between">
          <div>
            <p style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--green-dark)', marginBottom: '8px' }}>{currentTime}</p>
            <h2>{greeting}, Admin ⚙️</h2>
            <p>Platform status and administrative actions.</p>
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="s-label">Total Users</div><div className="s-value">{loading ? '-' : stats.totalUsers}</div></div>
          <div className="stat-card"><div className="s-label">Total Listings</div><div className="s-value">{loading ? '-' : stats.activeListings}</div></div>
          <div className="stat-card"><div className="s-label">Pending Reviews</div><div className="s-value" style={{color:'var(--gold)'}}>{loading ? '-' : stats.pendingReviews}</div></div>
        </div>

        <div className="two-col" style={{marginTop:'30px'}}>
           <div style={{padding:'24px', background:'white', borderRadius:'12px', border:'1px solid var(--border)', cursor:'pointer', textAlign:'center'}} onClick={() => goTo('admin-listings')}>
                <div style={{fontSize:'3rem', marginBottom:'16px'}}>📋</div>
                <div style={{fontWeight:700, color:'var(--text-dark)'}}>Review Listings</div>
                <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'8px'}}>Review {stats.pendingReviews} pending crops from farmers</div>
           </div>
           <div style={{padding:'24px', background:'white', borderRadius:'12px', border:'1px solid var(--border)', cursor:'pointer', textAlign:'center'}} onClick={() => goTo('admin-orders')}>
                <div style={{fontSize:'3rem', marginBottom:'16px'}}>🚚</div>
                <div style={{fontWeight:700, color:'var(--text-dark)'}}>Manage Orders</div>
                <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'8px'}}>Assign delivery and monitor tracking status</div>
           </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
