import React from 'react';
import { useAppContext } from '../context/AppContext';

const Sidebar = ({ activePage }) => {
  const { role, goTo, logout, unreadCount } = useAppContext();

  // Helper for determining active class
  const isActive = (page) => activePage === page ? ' active' : '';

if (role === 'farmer') {
    return (
      <aside className="sidebar">
        <div className="sidebar-section-label">Main</div>
        <button className={`sidebar-item${isActive('farmer-dashboard')}`} onClick={() => goTo('farmer-dashboard')}><span className="s-icon">📊</span> Dashboard</button>
        <button className={`sidebar-item${isActive('soil-scanner')}`} onClick={() => goTo('soil-scanner')}><span className="s-icon">🔬</span> Soil Scanner</button>
        <button className={`sidebar-item${isActive('government-schemes')}`} onClick={() => goTo('government-schemes')}><span className="s-icon">🏛️</span> Gov Schemes</button>
        <button className={`sidebar-item${isActive('my-listings')}`} onClick={() => goTo('my-listings')}><span className="s-icon">📦</span> My Listings</button>
        <button className={`sidebar-item${isActive('farmer-orders')}`} onClick={() => goTo('farmer-orders')}><span className="s-icon">📋</span> Orders</button>
        <div className="sidebar-section-label">Account</div>
        <button className={`sidebar-item${isActive('marketplace')}`} onClick={() => goTo('marketplace')}><span className="s-icon">🛒</span> Marketplace</button>
        <button className={`sidebar-item${isActive('notifications')}`} onClick={() => goTo('notifications')}>
          <span className="s-icon notification-badge">
            🔔
            {unreadCount > 0 && <span className="notification-badge-count">{unreadCount}</span>}
          </span>
          Notifications
        </button>
        <button className={`sidebar-item${isActive('profile')}`} onClick={() => goTo('profile')}><span className="s-icon">👤</span> Profile</button>
        <button className="sidebar-item" onClick={logout} style={{marginTop:'auto'}}><span className="s-icon">🚪</span> Logout</button>
      </aside>
    );
  }

if (role === 'buyer') {
    return (
      <aside className="sidebar">
        <div className="sidebar-section-label">Main</div>
        <button className={`sidebar-item${isActive('buyer-dashboard')}`} onClick={() => goTo('buyer-dashboard')}><span className="s-icon">📊</span> Dashboard</button>
        <button className={`sidebar-item${isActive('marketplace')}`} onClick={() => goTo('marketplace')}><span className="s-icon">🛒</span> Marketplace</button>
        <button className={`sidebar-item${isActive('buyer-orders')}`} onClick={() => goTo('buyer-orders')}><span className="s-icon">📦</span> My Orders</button>
        <div className="sidebar-section-label">Account</div>
        <button className={`sidebar-item${isActive('notifications')}`} onClick={() => goTo('notifications')}>
          <span className="s-icon notification-badge">
            🔔
            {unreadCount > 0 && <span className="notification-badge-count">{unreadCount}</span>}
          </span>
          Notifications
        </button>
        <button className={`sidebar-item${isActive('profile')}`} onClick={() => goTo('profile')}><span className="s-icon">👤</span> Profile</button>
        <button className="sidebar-item" onClick={logout} style={{marginTop:'auto'}}><span className="s-icon">🚪</span> Logout</button>
      </aside>
    );
  }

if (role === 'admin') {
    return (
      <aside className="sidebar">
        <div className="sidebar-section-label">Admin Panel</div>
        <button className={`sidebar-item${isActive('admin-dashboard')}`} onClick={() => goTo('admin-dashboard')}><span className="s-icon">📊</span> Dashboard</button>
        <button className={`sidebar-item${isActive('admin-users')}`} onClick={() => goTo('admin-users')}><span className="s-icon">👥</span> Users</button>
        <button className={`sidebar-item${isActive('admin-listings')}`} onClick={() => goTo('admin-listings')}><span className="s-icon">📋</span> Listings</button>
        <button className={`sidebar-item${isActive('admin-orders')}`} onClick={() => goTo('admin-orders')}><span className="s-icon">🚚</span> Orders</button>
        <button className={`sidebar-item${isActive('admin-delivery-agents')}`} onClick={() => goTo('admin-delivery-agents')}><span className="s-icon">🏃</span> Delivery Agents</button>
        <button className={`sidebar-item${isActive('notifications')}`} onClick={() => goTo('notifications')}>
          <span className="s-icon notification-badge">
            🔔
            {unreadCount > 0 && <span className="notification-badge-count">{unreadCount}</span>}
          </span>
          Notifications
        </button>
        <button className={`sidebar-item${isActive('profile')}`} onClick={() => goTo('profile')}><span className="s-icon">👤</span> Profile</button>
        <div className="sidebar-section-label">System</div>
        <button className="sidebar-item" onClick={logout} style={{marginTop:'auto'}}><span className="s-icon">🚪</span> Logout</button>
      </aside>
    );
  }

  return null;
};

export default Sidebar;
