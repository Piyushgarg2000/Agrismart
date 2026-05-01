import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const BuyerOrders = () => {
  const { showToast } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState(null);

  const loadOrders = async () => {
    try {
      const data = await fetchApi('/orders/buyer');
      if (data.success) setOrders(data.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleMarkReceived = async (orderId) => {
    try {
      const data = await fetchApi(`/orders/${orderId}/received`, {
        method: 'PATCH'
      });
      if (data.success) {
        showToast('Order marked as received!');
        setConfirmModal(null);
        loadOrders();
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update order', 'error');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="buyer-orders" />
      <main className="dash-content">
        <div className="dash-header flex-between">
          <div><h2>My Orders</h2><p>Track your purchases and view order history.</p></div>
        </div>
        <div className="card">
          <table className="data-table">
            <thead>
              <tr><th>Order ID</th><th>Crop</th><th>Farmer</th><th>Quantity</th><th>Total Amount</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{textAlign:'center'}}>Loading...</td></tr>
              ) : orders.length === 0 ? (
<tr><td colSpan="7" style={{textAlign:'center'}}>No orders found.</td></tr>
              ) : orders.map(o => (
                <tr key={o.transaction_id}>
                  <td>#ORD-00{o.transaction_id}</td>
                  <td style={{fontWeight:600}}>{o.crop_name}</td>
                  <td>{o.first_name} {o.last_name} 📍 {o.farmer_location || 'India'}</td>
                  <td>{Number(o.quantity).toLocaleString()} kg</td>
                  <td style={{fontWeight:700}}>₹{Number(o.amount).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${o.status === 'Confirmed' ? 'badge-blue' : o.status === 'Dispatched' ? 'badge-gold' : o.status === 'Delivered' || o.status === 'Completed' ? 'badge-green' : o.status === 'Placed' ? 'badge-gold' : 'badge-gray'}`}>
                      {o.status}
                    </span>
                    <div style={{marginTop:'6px', fontSize:'0.8rem', color:'var(--text-light)'}}>
                      {o.status === 'Dispatched' ? 'In Transit' : o.status === 'Confirmed' ? 'Awaiting dispatch' : o.status === 'Completed' ? 'Order Completed' : ''}
                    </div>
                    {o.delivery_agent_name && (
                      <div style={{marginTop:'8px', padding:'8px', background:'#f0fdf4', borderRadius:'6px', border:'1px solid #bbf7d0'}}>
                        <div style={{fontSize:'0.75rem', color:'#166534', fontWeight:600}}>Delivery Agent</div>
                        <div style={{fontSize:'0.9rem', fontWeight:600, color:'#15803d'}}>{o.delivery_agent_name}</div>
                        <div style={{fontSize:'0.85rem', color:'#166534'}}>📞 {o.delivery_agent_phone}</div>
                      </div>
                    )}
<div style={{marginTop:'4px', fontSize:'0.8rem', color:'var(--text-light)'}}>Paid via {o.payment_method} ({o.payment_status})</div>
                    {(o.status === 'Confirmed' || o.status === 'Dispatched' || o.status === 'Delivered') && (
                      <button 
                        className="btn btn-sm btn-success" 
                        style={{marginTop:'8px', width:'100%'}}
                        onClick={() => setConfirmModal(o)}
                      >
                        ✓ I Have Received
                      </button>
                    )}
                  </td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {confirmModal && (
        <Modal onClose={() => setConfirmModal(null)}>
          <div style={{textAlign:'center', padding:'16px'}}>
            <h2 style={{marginBottom:'16px'}}>Confirm Order Received</h2>
            <p style={{marginBottom:'24px', color:'var(--text-light)'}}>
              Have you received your order for <strong>{confirmModal.crop_name}</strong> (Order #ORD-00{confirmModal.transaction_id})?
            </p>
            <div className="flex-center" style={{gap:'12px'}}>
              <button className="btn btn-secondary" onClick={() => setConfirmModal(null)}>
                Cancel
              </button>
              <button className="btn btn-success" onClick={() => handleMarkReceived(confirmModal.transaction_id)}>
                Yes, I Have Received
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BuyerOrders;
