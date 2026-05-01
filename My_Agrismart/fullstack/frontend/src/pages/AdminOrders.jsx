import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';
import { useAppContext } from '../context/AppContext';

const statusOptions = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Dispatched', 'Cancelled'],
  Dispatched: ['Delivered', 'Cancelled'],
  Delivered: ['Completed'],
  Completed: [],
  Cancelled: []
};

const AdminOrders = () => {
  const { showToast } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [drafts, setDrafts] = useState({});
  const [deliveryAgents, setDeliveryAgents] = useState([]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const url = filterStatus === 'all' ? '/admin/transactions' : `/admin/transactions?status=${filterStatus}`;
      const data = await fetchApi(url);
      if (data.success) {
        setOrders(data.data);
        setDrafts(data.data.reduce((acc, order) => {
          acc[order.transaction_id] = { 
            status: order.status, 
            deliveryAgentId: order.delivery_agent_id || '' 
          };
          return acc;
        }, {}));
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load admin orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadDeliveryAgents = async () => {
    try {
      const data = await fetchApi('/admin/delivery-agents');
      if (data.success) setDeliveryAgents(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadOrders();
    loadDeliveryAgents();
  }, [filterStatus]);

  const handleUpdate = async (order) => {
    try {
      const draft = drafts[order.transaction_id];
      await fetchApi(`/orders/${order.transaction_id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: draft.status !== order.status ? draft.status : undefined,
          deliveryBoy: draft.deliveryBoy !== (order.delivery_boy || '') ? draft.deliveryBoy : undefined
        })
      });
      showToast('Order updated successfully');
      loadOrders();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update order', 'error');
    }
  };

  const renderStatusBadge = (status) => {
    const color = status === 'Confirmed' ? 'badge-blue' : status === 'Delivered' ? 'badge-green' : status === 'Placed' ? 'badge-gold' : status === 'Cancelled' ? 'badge-gray' : 'badge-gray';
    return <span className={`badge ${color}`}>{status}</span>;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="admin-orders" />
      <main className="dash-content">
        <div className="dash-header flex-between">
          <div>
            <h2>Admin Orders</h2>
            <p>Assign delivery boys, track shipments, and update order status.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>Filter:</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All</option>
              <option value="Placed">Placed</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Dispatched">Dispatched</option>
<option value="Delivered">Delivered</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="card">
          <table className="data-table">
<thead>
              <tr>
                <th>Order ID</th>
                <th>Crop</th>
                <th>Buyer</th>
                <th>Farmer</th>
                <th>Qty</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Delivery Boy</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="10" style={{ textAlign: 'center' }}>Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="10" style={{ textAlign: 'center' }}>No orders found.</td></tr>
              ) : orders.map(order => (
<tr key={order.transaction_id}>
                  <td>#ORD-00{order.transaction_id}</td>
                  <td>{order.crop_name}</td>
                  <td>{order.buyer_first} {order.buyer_last}</td>
                  <td>{order.farmer_first} {order.farmer_last}</td>
                  <td>{Number(order.quantity)} kg</td>
                  <td>₹{Number(order.amount).toLocaleString()}</td>
                  <td>
                    <div style={{fontWeight:700}}>{order.payment_method}</div>
                    <div style={{fontSize:'0.8rem', color:'var(--text-light)'}}>{order.payment_status}</div>
                  </td>
                  <td>{renderStatusBadge(order.status)}</td>
<td>
                    <div style={{padding:'8px', color:'var(--text-dark)'}}>
                      {order.delivery_agent_name || <span style={{color:'var(--text-light)'}}>Not assigned</span>}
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

export default AdminOrders;
