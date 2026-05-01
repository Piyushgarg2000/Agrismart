import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';

const MyListings = ({ setModalContent }) => {
  const { showToast } = useAppContext();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    try {
      const data = await fetchApi('/crops/my');
      if (data.success && data.data) {
        // Extract listings array from the nested data object
        setListings(Array.isArray(data.data.listings) ? data.data.listings : []);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleCreateSubmit = async (formData) => {
    try {
      await fetchApi('/crops', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      showToast('Listing submitted! Admin will review shortly. ✅');
      setModalContent(null);
      fetchListings(); // Refresh the list
    } catch (err) {
      showToast(err.message || 'Failed to create listing', 'error');
    }
  };

const handleNewListing = () => {
    let formData = { crop_name: '', quantity: '', price: '', description: '', image_url: 'crop_placeholder.jpg', upi_id: '' };
    
    // We create an internal inline component or handler for the modal
    const ModalBody = () => {
      const [form, setForm] = useState(formData);
      return (
        <>
          <div className="modal-header">
            <h3>Create New Listing</h3>
            <button className="modal-close" onClick={() => setModalContent(null)}>×</button>
          </div>
          <div className="modal-form">
            <div className="form-group"><label>Crop Name</label><input type="text" placeholder="e.g. Wheat" onChange={e => setForm({...form, crop_name: e.target.value})} /></div>
            <div className="two-col">
              <div className="form-group"><label>Quantity (kg)</label><input type="number" onChange={e => setForm({...form, quantity: e.target.value})} /></div>
              <div className="form-group"><label>Price (₹/qtl)</label><input type="number" onChange={e => setForm({...form, price: e.target.value})} /></div>
            </div>
            <div className="form-group">
              <label>UPI ID for Payment</label>
              <input type="text" value={form.upi_id} onChange={e => setForm({...form, upi_id: e.target.value})} placeholder="e.g. farmer@upi" />
              <small style={{color:'var(--text-light)', fontSize:'0.75rem'}}>Enter your UPI ID to receive payments</small>
            </div>
            <div className="form-group">
              <label>Quality Rating</label>
              <select className="form-select" style={{width:'100%', padding:'10px', borderRadius:'var(--radius)', border:'1px solid var(--border)'}} onChange={e => setForm({...form, quality: parseInt(e.target.value)})}>
                <option value="5">⭐⭐⭐⭐⭐ (Highest Quality)</option>
                <option value="4">⭐⭐⭐⭐ (Great Quality)</option>
                <option value="3">⭐⭐⭐ (Standard Quality)</option>
                <option value="2">⭐⭐ (Lower Quality)</option>
                <option value="1">⭐ (Poor Quality)</option>
              </select>
            </div>
            <div className="form-group"><label>Description</label><textarea placeholder="Describe your crop condition, variety, and harvesting details..." onChange={e => setForm({...form, description: e.target.value})}></textarea></div>
            <button className="btn btn-primary" style={{justifyContent:'center', width: '100%'}} onClick={() => handleCreateSubmit(form)}>
              Submit for Approval →
            </button>
          </div>
        </>
      );
    };
    setModalContent(<ModalBody />);
  };

  const deleteListing = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await fetchApi(`/crops/${id}`, { method: 'DELETE' });
      showToast('Listing deleted', 'error');
      fetchListings();
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  const activeCount = listings.filter(l => l.status === 'active').length;
  const pendingCount = listings.filter(l => l.status === 'pending').length;
  const soldCount = listings.filter(l => l.status === 'sold').length;

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="my-listings" />
      <main className="dash-content">
        <div className="dash-header flex-between">
          <div><h2>My Listings</h2><p>Manage your crop listings. Admin reviews new listings before they go live.</p></div>
          <button className="btn btn-primary" onClick={handleNewListing}>+ New Listing</button>
        </div>
        <div className="stats-grid" style={{gridTemplateColumns:'repeat(3,1fr)',marginBottom:'24px'}}>
          <div className="stat-card"><div className="s-label">Active</div><div className="s-value" style={{color:'var(--green-dark)'}}>{loading ? '-' : activeCount}</div></div>
          <div className="stat-card"><div className="s-label">Pending Approval</div><div className="s-value" style={{color:'var(--gold)'}}>{loading ? '-' : pendingCount}</div></div>
          <div className="stat-card"><div className="s-label">Sold Items</div><div className="s-value" style={{color:'var(--text-light)'}}>{loading ? '-' : soldCount}</div></div>
        </div>
        <div className="listings-table-wrap">
          <table className="data-table">
            <thead><tr><th>Crop</th><th>Qty (kg)</th><th>Price/qtl</th><th>Status</th><th>Listed On</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign:'center'}}>Loading listings...</td></tr>
              ) : listings.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign:'center'}}>No listings found. Create one!</td></tr>
              ) : listings.map(l => (
                <tr key={l.crop_id}>
                  <td><div style={{fontWeight:600}}>{l.crop_name}</div></td>
                  <td>{Number(l.quantity).toLocaleString()}</td>
                  <td>₹{Number(l.price).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${l.status === 'active' ? 'badge-green' : l.status === 'pending' ? 'badge-gold' : 'badge-gray'}`}>
                      {l.status}
                    </span>
                  </td>
                  <td>{new Date(l.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => deleteListing(l.crop_id)}>🗑</button>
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

export default MyListings;
