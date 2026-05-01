import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';

const GovernmentSchemes = () => {
  const { goTo } = useAppContext();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - in real app, fetch from API
    const mockSchemes = [
      {
        id: 1,
        title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
        description: 'Direct income support of ₹6,000 per year to farmer families',
        eligibility: 'Small and marginal farmers with landholding up to 2 hectares',
        benefits: '₹2,000 quarterly installments',
        status: 'Active'
      },
      {
        id: 2,
        title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        description: 'Crop insurance scheme to protect farmers against crop loss',
        eligibility: 'All farmers growing notified crops',
        benefits: 'Compensation for crop loss due to natural calamities',
        status: 'Active'
      },
      {
        id: 3,
        title: 'Soil Health Card Scheme',
        description: 'Provides soil health cards to farmers for better farming',
        eligibility: 'All farmers',
        benefits: 'Free soil testing and recommendations',
        status: 'Active'
      },
      {
        id: 4,
        title: 'National Agriculture Market (eNAM)',
        description: 'Online trading platform for agricultural commodities',
        eligibility: 'Farmers, traders, and buyers',
        benefits: 'Better price discovery and transparent trading',
        status: 'Active'
      },
      {
        id: 5,
        title: 'Kisan Credit Card (KCC)',
        description: 'Credit facility for farmers for agricultural needs',
        eligibility: 'Farmers with landholding',
        benefits: 'Short-term credit up to ₹3 lakh',
        status: 'Active'
      }
    ];

    // Simulate API call
    setTimeout(() => {
      setSchemes(mockSchemes);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="schemes" />
      <main className="dash-content">
        <div className="dash-header">
          <h2>Government Schemes for Farmers 🏛️</h2>
          <p>Latest schemes and subsidies available for farmers in India.</p>
        </div>

        {loading ? (
          <div style={{textAlign:'center', padding:'40px'}}>Loading schemes...</div>
        ) : (
          <div className="schemes-grid" style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(400px, 1fr))', gap:'20px'}}>
            {schemes.map((scheme) => (
              <div key={scheme.id} className="card" style={{height:'fit-content'}}>
                <div style={{borderBottom:'1px solid var(--border)', paddingBottom:'16px', marginBottom:'16px'}}>
                  <h3 style={{fontSize:'1.2rem', marginBottom:'8px'}}>{scheme.title}</h3>
                  <div className={`badge ${scheme.status === 'Active' ? 'badge-green' : 'badge-gray'}`} style={{fontSize:'0.8rem'}}>
                    {scheme.status}
                  </div>
                </div>
                <p style={{color:'var(--text-light)', marginBottom:'12px'}}>{scheme.description}</p>
                <div style={{marginBottom:'12px'}}>
                  <strong>Eligibility:</strong> {scheme.eligibility}
                </div>
                <div style={{marginBottom:'16px'}}>
                  <strong>Benefits:</strong> {scheme.benefits}
                </div>
                <button className="btn btn-primary" style={{width:'100%'}} onClick={() => goTo('my-listings')}>
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default GovernmentSchemes;