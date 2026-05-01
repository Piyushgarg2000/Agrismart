import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 23) return 'Good Evening';
  return 'Good Night';
};

const Login = () => {
  const { goTo, showToast, setRole, setUser } = useAppContext();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [greeting, setGreeting] = useState(getTimeBasedGreeting());
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));

  useEffect(() => {
    const timer = setInterval(() => {
      setGreeting(getTimeBasedGreeting());
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async () => {
    if (!email || !pass) { 
      showToast('Please enter both email and password', 'error'); 
      return; 
    }
    setLoading(true);
    try {
      const data = await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass })
      });
      setUser(data.user);
      setRole(data.user.role);
      showToast(`Signed in successfully! Welcome back ${data.user.first_name || ''} 🌾`);
      setTimeout(() => goTo(`${data.user.role}-dashboard`), 800);
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (roleValue) => {
    setRole(roleValue);
    showToast(`Bypassed to demo Dashboard ${roleValue}`);
    setTimeout(() => goTo(`${roleValue}-dashboard`), 600);
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <p style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--green-dark)', marginBottom: '8px' }}>{currentTime}</p>
        <h2>{greeting} to AgriSmart!</h2>
        <p>Sign in to access your dashboard, scan soil, manage listings, and track your orders in real-time.</p>
        <div className="auth-perks" style={{marginTop:'40px'}}>
          <div className="auth-perk"><div className="auth-perk-icon">🌾</div><div className="auth-perk-text">Farmer — Soil Scanner, Listings, Orders</div></div>
          <div className="auth-perk"><div className="auth-perk-icon">🛒</div><div className="auth-perk-text">Buyer — Marketplace, Checkout, Tracking</div></div>
          <div className="auth-perk"><div className="auth-perk-icon">⚙️</div><div className="auth-perk-text">Admin — Platform Management & Reports</div></div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2>Sign In</h2>
          <p className="sub">Don't have an account? <a onClick={() => goTo('register')} style={{cursor:'pointer', color:'var(--green-dark)', fontWeight:600}}>Register free</a></p>
          <div className="auth-form">
            <div className="form-group"><label>Email Address</label><input type="email" placeholder="your@email.com" value={email} onChange={e=>setEmail(e.target.value)} /></div>
<div className="form-group"><label>Password</label><input type="password" placeholder="Enter your password" value={pass} onChange={e=>setPass(e.target.value)} autoComplete="current-password" /></div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <label style={{display:'flex',alignItems:'center',gap:'8px',fontSize:'0.88rem',cursor:'pointer'}}>
                <input type="checkbox" style={{accentColor:'var(--green-med)'}} /> Remember me
              </label>
              <a style={{color:'var(--green-dark)',fontSize:'0.88rem',fontWeight:600,cursor:'pointer'}} onClick={() => goTo('forgot-password')}>Forgot password?</a>
            </div>
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={handleLogin} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
