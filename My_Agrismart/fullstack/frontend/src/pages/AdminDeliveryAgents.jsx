import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { fetchApi } from '../utils/api';
import { useAppContext } from '../context/AppContext';

const AdminDeliveryAgents = () => {
  const { showToast } = useAppContext();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', location: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/admin/delivery-agents');
      if (data.success) setAgents(data.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load delivery agents', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      showToast('Name and phone are required', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const data = await fetchApi('/admin/delivery-agents', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      if (data.success) {
        showToast('Delivery agent added successfully!');
        setFormData({ name: '', phone: '', location: '' });
        setShowForm(false);
        loadAgents();
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to add delivery agent', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (agentId) => {
    if (!confirm('Are you sure you want to delete this delivery agent?')) return;

    try {
      const data = await fetchApi(`/admin/delivery-agents/${agentId}`, {
        method: 'DELETE'
      });
      if (data.success) {
        showToast('Delivery agent deleted!');
        loadAgents();
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete delivery agent', 'error');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="admin-delivery-agents" />
      <main className="dash-content">
        <div className="dash-header flex-between">
          <div>
            <h2>Delivery Agents</h2>
            <p>Manage delivery personnel for order dispatch.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Close Form' : '+ Add Agent'}
          </button>
        </div>

        {showForm && (
          <div className="card mb-24">
            <h3 style={{ marginBottom: '16px' }}>Add New Delivery Agent</h3>
            <form onSubmit={handleSubmit}>
              <div className="two-col">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    placeholder="Enter mobile number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Location (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter service area/location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Delivery Agent'}
              </button>
            </form>
          </div>
        )}

        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Added On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>Loading...</td>
                </tr>
              ) : agents.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    No delivery agents found. Add one to get started!
                  </td>
                </tr>
              ) : (
                agents.map((agent) => (
                  <tr key={agent.agent_id}>
                    <td>#AGT-00{agent.agent_id}</td>
                    <td style={{ fontWeight: 600 }}>{agent.name}</td>
                    <td>{agent.phone}</td>
                    <td>{agent.location || '-'}</td>
                    <td>{new Date(agent.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(agent.agent_id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminDeliveryAgents;
