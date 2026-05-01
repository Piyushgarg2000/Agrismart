import React from 'react';
import { useAppContext } from '../context/AppContext';

const Footer = () => {
  const { goTo } = useAppContext();

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo">🌾 AgriSmart</div>
          <p>AI-Driven Farm-to-Market Platform with Soil Intelligence. Built for Indian farmers — fair, transparent, and technology-powered.</p>
        </div>
        <div className="footer-col">
          <h4>Platform</h4>
          <span className="footer-link" onClick={() => goTo('marketplace')}>Marketplace</span>
          <span className="footer-link" onClick={() => goTo('soil-scanner')}>Soil Scanner</span>
          <span className="footer-link">Price Discovery</span>
          <span className="footer-link">Order Tracking</span>
        </div>
        <div className="footer-col">
          <h4>Company</h4>
          <span className="footer-link">About Us</span>
          <span className="footer-link">Careers</span>
          <span className="footer-link">Blog</span>
          <span className="footer-link">Contact</span>
        </div>
        <div className="footer-col">
          <h4>Support</h4>
          <span className="footer-link">Help Center</span>
          <span className="footer-link">Privacy Policy</span>
          <span className="footer-link">Terms of Service</span>
          <span className="footer-link">AGMARK Data</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 AgriSmart. All rights reserved.</span>
        <span>Stack: React.js · Node.js · MySQL · Python · OpenCV · ImageKit</span>
      </div>
    </footer>
  );
};

export default Footer;
