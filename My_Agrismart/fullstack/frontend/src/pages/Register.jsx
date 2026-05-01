import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const Register = () => {
  const { goTo, showToast, setRole } = useAppContext();
  
  // Form Step 1
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', phone: '', location: '', password: '', role: 'farmer'
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [otpId, setOtpId] = useState(null);
  
  // Form Step 2 (OTP)
  const [otp, setOtp] = useState('');

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleRegisterStage1 = async () => {
    setLoading(true);
    try {
      const data = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      // Registration successful, OTP sent
      showToast(data.message);
      setOtpId(data.otpId);
      setStep(2);
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return showToast('Please enter the OTP', 'error');
    setLoading(true);
    try {
      await fetchApi('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ otpId, otp })
      });
      showToast('Account verified! Please log in.');
      setTimeout(() => goTo('login'), 1200);
    } catch (err) {
      showToast(err.message || 'OTP Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <h2>Join thousands of farmers selling smarter.</h2>
        <p>Register in under 2 minutes. Start scanning your soil and listing crops today — completely free for farmers.</p>
        <div className="auth-perks">
          <div className="auth-perk"><div className="auth-perk-icon">🔬</div><div className="auth-perk-text">Free AI soil scanning</div></div>
          <div className="auth-perk"><div className="auth-perk-icon">💰</div><div className="auth-perk-text">Fair AGMARK-backed price discovery</div></div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          {step === 1 ? (
            <>
              <h2>Create Account</h2>
              <p className="sub">Already have an account? <a onClick={() => goTo('login')} style={{cursor:'pointer', color:'var(--green-dark)', fontWeight:600}}>Sign in</a></p>
              <div className="auth-form">
                <div className="form-group">
                  <label>I am a…</label>
                  <div className="role-selector">
                    <div className={`role-option ${formData.role === 'farmer' ? 'selected' : ''}`} onClick={() => setFormData({...formData, role: 'farmer'})}>
                      <div className="icon">🌾</div><div className="label">Farmer</div>
                    </div>
                    <div className={`role-option ${formData.role === 'buyer' ? 'selected' : ''}`} onClick={() => setFormData({...formData, role: 'buyer'})}>
                      <div className="icon">🛒</div><div className="label">Buyer</div>
                    </div>
                  </div>
                </div>
                <div className="two-col">
                  <div className="form-group"><label>First Name</label><input type="text" name="first_name" onChange={handleChange} /></div>
                  <div className="form-group"><label>Last Name</label><input type="text" name="last_name" onChange={handleChange} /></div>
                </div>
                <div className="form-group"><label>Email Address</label><input type="email" name="email" onChange={handleChange} /></div>
                <div className="form-group"><label>Phone Number</label><input type="tel" name="phone" onChange={handleChange} /></div>
                <div className="form-group"><label>Location / District</label><input type="text" name="location" onChange={handleChange} /></div>
<div className="form-group"><label>Password</label><input type="password" name="password" placeholder="Create a strong password" onChange={handleChange} autoComplete="new-password" /></div>
                <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={handleRegisterStage1} disabled={loading}>
                  {loading ? 'Sending Request...' : 'Create Account →'}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>Verify Email ID</h2>
              <p className="sub">Check your email. We've sent a 6-digit OTP code.</p>
              <div className="auth-form">
                <div className="form-group">
                  <label>Enter 6-Digit OTP</label>
                  <input type="text" placeholder="123456" value={otp} onChange={e=>setOtp(e.target.value)} maxLength={6} style={{fontSize:'1.5rem', letterSpacing:'4px', textAlign:'center'}} />
                </div>
                <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={handleVerifyOtp} disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
                <button className="btn btn-ghost" style={{width:'100%',justifyContent:'center'}} onClick={() => setStep(1)} disabled={loading}>
                  Back to Register
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
