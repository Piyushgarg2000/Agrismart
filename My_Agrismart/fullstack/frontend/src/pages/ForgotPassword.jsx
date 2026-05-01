import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const ForgotPassword = () => {
  const { goTo, showToast } = useAppContext();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('request');

  const handleSendOtp = async () => {
    if (!email) {
      showToast('Please enter your email', 'error');
      return;
    }

    setLoading(true);
    try {
      await fetchApi('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast('OTP sent if the email exists. Check your inbox.', 'success');
      setStep('reset');
    } catch (err) {
      showToast(err.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email || !otp || !newPassword) {
      showToast('Email, OTP, and new password are required', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }

    setLoading(true);
    try {
      await fetchApi('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, otp, newPassword }),
      });
      showToast('Password reset successful. Please log in.', 'success');
      goTo('login');
    } catch (err) {
      showToast(err.message || 'Failed to reset password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <h2>Reset your password</h2>
        <p>Enter the email associated with your account, then use the OTP sent to your inbox.</p>
        {step === 'request' ? (
          <p className="sub">We will email a 6-digit OTP to reset your password.</p>
        ) : (
          <p className="sub">Enter the OTP and your new password to finish resetting your account.</p>
        )}
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2>{step === 'request' ? 'Forgot Password' : 'Reset Password'}</h2>
          <div className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            {step === 'reset' && (
              <>
                <div className="form-group">
                  <label>OTP Code</label>
                  <input type="text" placeholder="Enter 6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" placeholder="Enter new password" value={newPassword} onChange={e => setNewPassword(e.target.value)} autoComplete="new-password" />
                </div>
              </>
            )}
            <button className="btn btn-primary" style={{width:'100%', justifyContent:'center'}} onClick={step === 'request' ? handleSendOtp : handleResetPassword} disabled={loading}>
              {loading ? 'Please wait...' : step === 'request' ? 'Send OTP' : 'Reset Password'}
            </button>
            <div style={{marginTop:'16px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <button className="btn btn-secondary" style={{width:'48%'}} onClick={() => goTo('login')} disabled={loading}>
                Back to login
              </button>
              {step === 'reset' && (
                <button className="btn btn-link" style={{width:'48%'}} onClick={() => setStep('request')} disabled={loading}>
                  Resend OTP
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
