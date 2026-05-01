import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';
import { useAppContext } from '../context/AppContext';

const FarmerOrders = () => {
  const { showToast } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const data = await fetchApi('/orders/farmer');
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

  // Farmer marks order as ready for dispatch (auto-assigns delivery agent)
  const handleDispatch = async (transactionId) => {
    try {
      const data = await fetchApi(`/orders/${transactionId}/dispatch`, {
        method: 'PATCH',
        body: JSON.stringify({})
      });
      if (data.success) {
        showToast(data.message || 'Order marked for dispatch!');
        loadOrders();
      }
    } catch (err) {
      showToast(err.message || 'Failed to mark for dispatch', 'error');
    }
  };

  // Legacy status update for other cases
  const updateStatus = async (transactionId, status) => {
    try {
      await fetchApi(`/orders/${transactionId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      showToast('Order status updated!');
      loadOrders();
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="farmer-orders" />
      <main className="dash-content">
        <div className="dash-header">
          <h2>My Orders</h2>
          <p>Track crops that buyers have ordered from you.</p>
        </div>
        
        <div className="card">
          <table className="data-table">
            <thead>
              <tr><th>Order ID</th><th>Crop</th><th>Quantity</th><th>Total Amount</th><th>Buyer Details</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{textAlign:'center'}}>Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="7" style={{textAlign:'center'}}>No orders found.</td></tr>
              ) : orders.map(o => (
                <tr key={o.transaction_id}>
                  <td>#ORD-00{o.transaction_id}</td>
                  <td style={{fontWeight:600}}>{o.crop_name}</td>
                  <td>{Number(o.quantity)} kg</td>
                  <td>₹{Number(o.amount).toLocaleString()}</td>
                  <td>{o.first_name} {o.last_name}<br/><span style={{fontSize:'0.8rem',color:'var(--text-light)'}}>{o.buyer_phone || o.buyer_email}</span></td>
<td>
                    <span className={`badge ${o.status === 'Confirmed' ? 'badge-blue' : o.status === 'Dispatched' ? 'badge-gold' : o.status === 'Delivered' || o.status === 'Completed' ? 'badge-green' : o.status === 'Placed' ? 'badge-gold' : 'badge-gray'}`}>
                      {o.status}
                    </span>
                    <div style={{marginTop:'6px', fontSize:'0.8rem', color:'var(--text-light)'}}>
                      {o.status === 'Dispatched' ? 'In Transit' : o.status === 'Confirmed' ? 'Ready for dispatch' : o.status === 'Completed' ? 'Order Completed' : ''}
                    </div>
                    {o.delivery_agent_name && (
                      <div style={{marginTop:'8px', padding:'6px', background:'#f0fdf4', borderRadius:'6px', border:'1px solid #bbf7d0'}}>
                        <div style={{fontSize:'0.75rem', color:'#166534', fontWeight:600}}>Delivery: {o.delivery_agent_name}</div>
                        <div style={{fontSize:'0.8rem', color:'#166534'}}>📞 {o.delivery_agent_phone}</div>
                      </div>
                    )}
                    <div style={{marginTop:'4px', fontSize:'0.8rem', color:'var(--text-light)'}}>Paid via {o.payment_method}</div>
                  </td>
                  <td>
                    {o.status === 'Placed' && <button className="btn btn-sm btn-primary" onClick={() => handleDispatch(o.transaction_id)}>Ready for Dispatch</button>}
                    {o.status === 'Confirmed' && <button className="btn btn-sm btn-ghost" onClick={() => handleDispatch(o.transaction_id)}>Dispatch Now</button>}
                    {o.status === 'Dispatched' && <button className="btn btn-sm btn-success" onClick={() => updateStatus(o.transaction_id, 'Delivered')}>Mark Delivered</button>}
                    {o.status === 'Dispatched' && !o.delivery_agent_name && <div style={{fontSize:'0.85rem', color:'var(--text-light)'}}>Assign delivery boy in admin panel</div>}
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

export default FarmerOrders;
