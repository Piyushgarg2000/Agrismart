import React from 'react';
import { useAppContext } from '../context/AppContext';

const Landing = () => {
  const { goTo, setRole } = useAppContext();

  return (
    <>
      <section className="hero">
        <div className="hero-left">
          <div className="hero-eyebrow">🇮🇳 Built for Indian Farmers</div>
          <h1 className="hero-title">Farm Smart,<br />Sell <span>Direct</span>.</h1>
          <p className="hero-sub">AgriSmart connects farmers directly to buyers with AI-powered soil intelligence — no middlemen, fair prices, and crop recommendations tailored to your land.</p>
          <div className="hero-ctas">
            <button className="btn btn-primary" onClick={() => goTo('register')}>🌱 Start as Farmer</button>
            <button className="btn btn-clay" onClick={() => goTo('register')}>🛒 Buy Fresh Crops</button>
            <button className="btn btn-ghost" onClick={() => goTo('marketplace')}>👁 Browse Market</button>
          </div>
          <div className="hero-stats">
            <div className="stat-item"><div className="stat-num">12K+</div><div className="stat-label">Farmers</div></div>
            <div className="stat-item"><div className="stat-num">₹4.2Cr</div><div className="stat-label">Traded</div></div>
            <div className="stat-item"><div className="stat-num">95%</div><div className="stat-label">Accuracy</div></div>
          </div>
        </div>
        <div className="hero-visual">
          {/* Top Right Wheat & Leaves Image */}
          <img 
            src="/wheat-leaves.png" 
            alt="Wheat and Leaves" 
            style={{
              position: 'absolute',
              top: '-40px',
              right: '-30px',
              width: '300px',
              filter: 'drop-shadow(0 20px 40px rgba(26,92,42,0.15))',
              mixBlendMode: 'multiply',
              transform: 'rotate(6deg)',
              zIndex: 1
            }} 
          />
          {/* Centered Support Farmers Image */}
          <img 
            src="/support-farmers.png" 
            alt="We Support Farmers" 
            style={{
              position: 'relative',
              width: '360px',
              filter: 'drop-shadow(0 16px 36px rgba(0,0,0,0.12))',
              mixBlendMode: 'multiply',
              zIndex: 2
            }} 
          />
        </div>
      </section>

      <section className="features">
        <div className="section-header">
          <div className="section-tag">Platform Features</div>
          <h2>Everything a farmer needs</h2>
        </div>
        <div className="features-grid">
          <div className="feature-card" onClick={() => { setRole('farmer'); goTo('soil-scanner'); }}>
            <div className="feature-icon">🔬</div>
            <h3>AI Soil Intelligence</h3>
            <p>Upload a soil photo. Our CNN/SVM model identifies your soil type — Sandy, Loamy, Clayey, Black, or Red Cotton — and recommends the top-3 crops with confidence percentages.</p>
          </div>
          <div className="feature-card" onClick={() => goTo('marketplace')}>
            <div className="feature-icon">🛒</div>
            <h3>Direct Marketplace</h3>
            <p>Farmers list crops with photos, pricing, and quantity. Buyers browse, filter, and order directly. No middlemen. Real-time AGMARK benchmark pricing ensures fairness.</p>
          </div>
          <div className="feature-card" onClick={() => goTo('register')}>
            <div className="feature-icon">📊</div>
            <h3>Smart Order Tracking</h3>
            <p>Full order lifecycle from Placed → Confirmed → Dispatched → Delivered. Real-time dashboard for both farmers and buyers. Audit trail stored in MySQL.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Fair Price Discovery</h3>
            <p>Integrated AGMARK government benchmark data shows market deviation on every listing. Farmers know if they're priced right. Buyers see transparent value.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Low-Bandwidth Ready</h3>
            <p>Client-side image compression keeps uploads under 200KB. Lazy loading, paginated APIs, and offline caching ensure smooth experience on 2G/3G rural networks.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Reviews & Trust</h3>
            <p>Post-delivery buyers leave 1–5 star ratings with comments. Build your farmer reputation. Buyers can make informed decisions from verified purchase reviews.</p>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="section-header">
          <div className="section-tag">How It Works</div>
          <h2 style={{ color: 'white' }}>From soil to sale in 4 steps</h2>
        </div>
        <div className="steps-grid">
          <div className="step"><div className="step-num">1</div><h3>Scan Your Soil</h3><p>Take a photo of your soil and upload it. AI identifies the type instantly.</p></div>
          <div className="step"><div className="step-num">2</div><h3>Get Crop Advice</h3><p>Receive top-3 crop recommendations with confidence scores tailored to your land.</p></div>
          <div className="step"><div className="step-num">3</div><h3>List Your Produce</h3><p>Create a crop listing with price, quantity, and images. Admin approves in minutes.</p></div>
          <div className="step"><div className="step-num">4</div><h3>Get Paid Directly</h3><p>Buyers place orders, payment confirmed, you dispatch and get paid. No middlemen.</p></div>
        </div>
      </section>

      <section className="cta-section">
        <div className="section-tag">Join AgriSmart Today</div>
        <h2>Start selling smarter, not harder</h2>
        <p>Over 12,000 farmers across India trust AgriSmart for fair crop trading and AI-guided decisions.</p>
        <div className="cta-btns">
          <button className="btn btn-primary" onClick={() => goTo('register')}>🌾 I'm a Farmer</button>
          <button className="btn btn-clay" onClick={() => goTo('register')}>🛒 I'm a Buyer</button>
        </div>
      </section>
    </>
  );
};

export default Landing;
