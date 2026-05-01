import React from 'react';
import { useAppContext } from '../context/AppContext';

const Navbar = () => {
  const { role, goTo, goBack, canGoBack, currentPage, logout } = useAppContext();

  return (
    <nav className="navbar" id="navbar">
      <div className="nav-left">
        {canGoBack && currentPage !== 'landing' && (
          <button className="back-btn" onClick={goBack} title="Go Back" id="back-button">
            ← Back
          </button>
        )}
        <div className="nav-logo" onClick={() => goTo('landing')}>
          <div className="logo-icon">🌾</div>
          AgriSmart
        </div>
      </div>
      <div className="nav-links">
        {!role && (
          <>
            <button className="nav-link" onClick={() => goTo('marketplace')}>Marketplace</button>
            <button className="nav-link" onClick={() => goTo('login')}>Sign In</button>
            <button className="btn btn-sm btn-primary" onClick={() => goTo('register')}>Get Started</button>
          </>
        )}
        {role === 'farmer' && (
          <>
            <span className="nav-role-tag badge badge-green">🌾 Farmer</span>
            <button className="nav-link" onClick={() => goTo('farmer-dashboard')}>Dashboard</button>
            <button className="nav-link" onClick={() => goTo('soil-scanner')}>Soil Scanner</button>
            <button className="nav-link" onClick={() => goTo('my-listings')}>Listings</button>
            <button className="nav-link" onClick={() => goTo('farmer-orders')}>Orders</button>
            <button className="nav-link" onClick={() => goTo('marketplace')}>Marketplace</button>
            <button className="btn btn-sm btn-ghost" onClick={logout}>Logout</button>
          </>
        )}
        {role === 'buyer' && (
          <>
            <span className="nav-role-tag badge badge-clay">🛒 Buyer</span>
            <button className="nav-link" onClick={() => goTo('buyer-dashboard')}>Dashboard</button>
            <button className="nav-link" onClick={() => goTo('marketplace')}>Marketplace</button>
            <button className="nav-link" onClick={() => goTo('buyer-orders')}>My Orders</button>
            <button className="btn btn-sm btn-ghost" onClick={logout}>Logout</button>
          </>
        )}
        {role === 'admin' && (
          <>
            <span className="nav-role-tag badge badge-red">⚙️ Admin</span>
            <button className="nav-link" onClick={() => goTo('admin-dashboard')}>Dashboard</button>
            <button className="nav-link" onClick={() => goTo('admin-users')}>Users</button>
            <button className="nav-link" onClick={() => goTo('admin-listings')}>Listings</button>
            <button className="btn btn-sm btn-ghost" onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
