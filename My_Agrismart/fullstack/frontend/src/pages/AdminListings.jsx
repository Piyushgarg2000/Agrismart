import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';

const AdminListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    try {
      const data = await fetchApi('/crops/admin');
      if (data.success && Array.isArray(data.data)) {
        setListings(data.data.filter(l => l.status === 'pending'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (cropId, actionType) => {
    try {
      await fetchApi(`/crops/${cropId}/${actionType}`, { method: 'PATCH' });
      fetchPending();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="admin-listings" />
      <main className="dash-content">
        <div className="dash-header">
          <h2>Review Listings</h2>
          <p>Verify and approve new crop listings to ensure AGMARK compliance.</p>
        </div>
        <div className="card">
          <table className="data-table">
            <thead>
              <tr><th>Crop & Details</th><th>Farmer</th><th>Qty (kg)</th><th>Price/qtl</th><th>Action</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{textAlign:'center'}}>Loading...</td></tr>
              ) : listings.length === 0 ? (
                <tr><td colSpan="5" style={{textAlign:'center'}}>No pending listings to review.</td></tr>
              ) : listings.map(l => (
                <tr key={l.crop_id}>
                  <td>
                    <div style={{fontWeight:600}}>{l.crop_name}</div>
                    <div style={{fontSize:'0.75rem',color:'var(--text-light)',marginTop:'4px'}}>{l.description}</div>
                  </td>
                  <td>{l.first_name} {l.last_name} 📍 {l.location || 'India'}</td>
                  <td>{Number(l.quantity).toLocaleString()}</td>
                  <td><strong style={{color:'var(--green-dark)'}}>₹{Number(l.price).toLocaleString()}</strong></td>
                  <td>
                    <div style={{display:'flex',gap:'10px'}}>
                      <button className="btn btn-sm btn-primary" onClick={() => handleAction(l.crop_id, 'approve')}>Approve</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleAction(l.crop_id, 'reject')}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminListings;
