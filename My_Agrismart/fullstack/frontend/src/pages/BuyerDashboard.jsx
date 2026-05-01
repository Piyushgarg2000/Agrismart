import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 23) return 'Good Evening';
  return 'Good Night';
};

const BuyerDashboard = () => {
  const { goTo, user } = useAppContext();
  const [data, setData] = useState({ stats: null, recentOrders: [], recommended: [] });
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
    const fetchDashboard = async () => {
      try {
        const res = await fetchApi('/dashboard/buyer');
        if (res.success && res.data) {
          setData({
            stats: res.data.stats,
            recentOrders: res.data.recentOrders || [],
            recommended: res.data.recommended || []
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const stats = data.stats || {};

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="buyer-dashboard" />
      <main className="dash-content">
        <div className="dash-header">
          <p style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--green-dark)', marginBottom: '8px' }}>{currentTime}</p>
          <h2>{greeting}, {user?.first_name || 'Buyer'} 🛒</h2>
          <p>Here is an overview of your sourcing and orders.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="s-icon">📦</div><div className="s-label">Total Orders</div><div className="s-value">{loading ? '-' : stats.totalOrders}</div><div className="s-change">Lifetime orders</div></div>
          <div className="stat-card"><div className="s-icon">🚚</div><div className="s-label">Pending Deliveries</div><div className="s-value">{loading ? '-' : stats.activeOrders}</div><div className="s-change">In transit / Confirmed</div></div>
          <div className="stat-card"><div className="s-icon">💸</div><div className="s-label">Total Spent</div><div className="s-value">₹{loading ? '-' : Number(stats.totalSpent || 0).toLocaleString()}</div><div className="s-change">Platform volume</div></div>
        </div>
        
        <div className="two-col" style={{marginBottom:'24px'}}>
          <div className="card">
            <div className="flex-between mb-16">
              <h3>Recommended for You</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => goTo('marketplace')}>Browse all</button>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
               {loading ? <p>Loading suggestions...</p> : data.recommended.length === 0 ? <p>No recommendations yet.</p> : data.recommended.map(c => (
                <div key={c.crop_id} className="card" style={{padding:'12px', background:'var(--bg-light)', cursor:'pointer'}} onClick={() => goTo('crop-detail', c.crop_id)}>
                  <div style={{fontWeight:700}}>{c.crop_name}</div>
                  <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:'4px'}}>📍 {c.location}</div>
                  <div style={{fontSize:'0.9rem', color:'var(--green-dark)', fontWeight:700, marginTop:'8px'}}>₹{Number(c.price).toLocaleString()}/qtl</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex-between mb-16">
              <h3>Recent Orders</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => goTo('buyer-orders')}>View history</button>
            </div>
            <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
               {loading ? <p>Loading orders...</p> : data.recentOrders.length === 0 ? <p style={{color:'var(--text-light)', fontSize:'0.9rem'}}>No orders placed yet.</p> : data.recentOrders.map(o => (
                <div key={o.transaction_id} style={{display:'flex', justifyContent:'space-between', padding:'10px', background:'var(--bg-light)', borderRadius:'8px', fontSize:'0.85rem'}}>
                   <div>
                     <div style={{fontWeight:600}}>{o.crop_name}</div>
                     <div style={{fontSize:'0.75rem', color:'var(--text-light)'}}>{o.first_name} {o.last_name}</div>
                   </div>
                   <div style={{textAlign:'right'}}>
                     <div style={{fontWeight:700}}>₹{Number(o.amount).toLocaleString()}</div>
                     <div style={{fontSize:'0.7rem', color:'var(--gold)', fontWeight:700}}>{o.status}</div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BuyerDashboard;
