import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';
import Sidebar from '../components/Sidebar';

const AdminUsers = () => {
  const { showToast } = useAppContext();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const data = await fetchApi('/admin/users');
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await fetchApi(`/admin/users/${userId}`, { method: 'DELETE' });
      showToast('User deleted successfully');
      fetchUsers();
    } catch (err) {
      showToast(err.message || 'Failed to delete user', 'error');
    }
  };

  const filteredUsers = users.filter(u => 
    u.first_name?.toLowerCase().includes(search.toLowerCase()) || 
    u.last_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="admin-users" />
      <main className="dash-content">
        <div className="dash-header"><h2>User Management</h2><p>View, approve, suspend, or remove platform users.</p></div>
        <div className="listings-table-wrap">
          <div className="table-header">
            <div className="search-bar" style={{margin:0,flex:1,maxWidth:'340px'}}>
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Location</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{textAlign:'center'}}>Loading users...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign:'center'}}>No users found.</td></tr>
              ) : filteredUsers.map(u => (
                <tr key={u.user_id}>
                  <td><strong>{u.first_name} {u.last_name}</strong></td>
                  <td><span className={`badge badge-${u.role === 'farmer' ? 'green' : 'clay'}`}>{u.role}</span></td>
                  <td>{u.email}</td>
                  <td>{u.location || 'N/A'}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.user_id)}>Delete</button>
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

export default AdminUsers;
