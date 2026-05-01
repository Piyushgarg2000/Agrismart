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

const FarmerDashboard = () => {
  const { goTo, user } = useAppContext();
  const [data, setData] = useState({ stats: null, recentOrders: [], listings: [] });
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
        const res = await fetchApi('/dashboard/farmer');
        if (res.success && res.data) {
          setData({
             stats: res.data.stats,
             recentOrders: res.data.recentOrders || [],
             listings: res.data.listings || []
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
      <Sidebar activePage="farmer-dashboard" />
      <main className="dash-content">
        <div className="dash-header">
          <p style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--green-dark)', marginBottom: '8px' }}>{currentTime}</p>
          <h2>{greeting}, {user?.first_name || 'Farmer'} 🌅</h2>
          <p>Here's what's happening on your farm today</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="s-icon">📦</div><div className="s-label">Active Listings</div><div className="s-value">{loading ? '-' : stats.activeListings}</div><div className="s-change">Listed for sale</div></div>
          <div className="stat-card"><div className="s-icon">📋</div><div className="s-label">Pending Orders</div><div className="s-value">{loading ? '-' : stats.pendingOrders}</div><div className="s-change">Needs dispatch</div></div>
          <div className="stat-card"><div className="s-icon">💰</div><div className="s-label">Completed Sales</div><div className="s-value">₹{loading ? '-' : Number(stats.totalRevenue || 0).toLocaleString()}</div><div className="s-change">Total revenue</div></div>
        </div>

        <div className="card" style={{marginBottom:'24px'}}>
          <div className="flex-between mb-16">
            <h3>Quick Actions</h3>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'20px'}}>
            <div 
              style={{padding:'24px', background:'var(--bg-light)', borderRadius:'12px', border:'1px solid var(--border)', cursor:'pointer', textAlign:'center'}} 
              onClick={() => goTo('soil-scanner')}
            >
              <div style={{fontSize:'3rem', marginBottom:'16px'}}>🔬</div>
              <div style={{fontWeight:700, color:'var(--text-dark)'}}>Scan Soil</div>
              <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'8px'}}>AI analysis for crop suitability</div>
            </div>
            <div 
              style={{padding:'24px', background:'var(--bg-light)', borderRadius:'12px', border:'1px solid var(--border)', cursor:'pointer', textAlign:'center'}} 
              onClick={() => goTo('my-listings')}
            >
              <div style={{fontSize:'3rem', marginBottom:'16px'}}>📦</div>
              <div style={{fontWeight:700, color:'var(--text-dark)'}}>Post Listing</div>
              <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginTop:'8px'}}>List crops on the marketplace</div>
            </div>
          </div>
        </div>

        <div className="two-col" style={{marginBottom:'24px'}}>
          <div className="card">
            <div className="flex-between mb-16">
              <h3>Inventory Overview</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => goTo('my-listings')}>Manage all</button>
            </div>
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              {loading ? <p>Loading listings...</p> : data.listings.length === 0 ? <p style={{color:'var(--text-light)', fontSize:'0.9rem'}}>No listings yet. Post your first crop!</p> : data.listings.map(l => (
                <div key={l.crop_id} style={{display:'flex', justifyContent:'space-between', padding:'10px', background:'var(--bg-light)', borderRadius:'8px', fontSize:'0.9rem'}}>
                  <span style={{fontWeight:600}}>{l.crop_name}</span>
                  <span style={{color:'var(--text-light)'}}>{l.quantity} kg @ ₹{l.price}</span>
                  <span className={`badge badge-${l.status === 'active' ? 'green' : 'gold'}`} style={{fontSize:'0.7rem'}}>{l.status}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="card">
            <div className="flex-between mb-16">
              <h3>Recent Orders</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => goTo('farmer-orders')}>View all</button>
            </div>
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
               {loading ? <p>Loading orders...</p> : data.recentOrders.length === 0 ? <p style={{color:'var(--text-light)', fontSize:'0.9rem'}}>No orders received yet.</p> : data.recentOrders.map(o => (
                <div key={o.transaction_id} style={{padding:'10px', borderBottom:'1px solid var(--border)', fontSize:'0.9rem'}}>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:'4px'}}>
                    <span style={{fontWeight:600}}>{o.crop_name}</span>
                    <span style={{fontWeight:700, color:'var(--green-dark)'}}>₹{Number(o.amount).toLocaleString()}</span>
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'var(--text-light)'}}>
                    <span>By {o.first_name} {o.last_name}</span>
                    <span>{o.status}</span>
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

export default FarmerDashboard;
