import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const AiResults = () => {
  const { goTo } = useAppContext();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  // Nutrient profiles based on soil types
  const nutrientProfiles = {
    'Alluvial Soil': { moisture: 'High', nitrogen: 'High', phosphorus: 'Moderate', potassium: 'Moderate' },
    'Arid Soil': { moisture: 'Low', nitrogen: 'Low', phosphorus: 'Low', potassium: 'Low' },
    'Black Soil': { moisture: 'Moderate', nitrogen: 'High', phosphorus: 'High', potassium: 'Moderate' },
    'Laterite Soil': { moisture: 'Moderate', nitrogen: 'Low', phosphorus: 'Low', potassium: 'Moderate' },
    'Mountain Soil': { moisture: 'High', nitrogen: 'Moderate', phosphorus: 'Moderate', potassium: 'High' },
    'Red Soil': { moisture: 'Low', nitrogen: 'Low', phosphorus: 'Moderate', potassium: 'High' },
    'Yellow Soil': { moisture: 'Low', nitrogen: 'Low', phosphorus: 'Moderate', potassium: 'Moderate' }
  };

  const normalizeSoilType = (soilType) => {
    if (!soilType) return '';
    let normalized = soilType.trim();
    normalized = normalized.replace(/\bSoil\s+Soil\b/i, 'Soil');
    normalized = normalized.replace(/\bSoil\b\s*$/i, 'Soil');
    return normalized;
  };

  const getCropIcon = (crop) => {
    const name = crop.toLowerCase();
    if (name.includes('wheat')) return '🌾';
    if (name.includes('maize') || name.includes('corn')) return '🌽';
    if (name.includes('rice')) return '🍚';
    if (name.includes('onion')) return '🧅';
    if (name.includes('potato') || name.includes('ragi') || name.includes('millet') || name.includes('barley')) return '🥔';
    if (name.includes('groundnut') || name.includes('peanut')) return '🥜';
    if (name.includes('sugarcane')) return '🎋';
    if (name.includes('banana')) return '🍌';
    if (name.includes('cotton')) return '🧵';
    if (name.includes('mustard')) return '🌼';
    if (name.includes('chickpea') || name.includes('soybean')) return '🌱';
    return '🌿';
  };

  useEffect(() => {
    const fetchLatestScan = async () => {
      try {
        const data = await fetchApi('/soil');
        if (data.success && data.data && data.data.length > 0) {
          setResult(data.data[0]); // The latest scan
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestScan();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="soil-scanner" />
      <main className="dash-content">
        <div className="dash-header">
          <h2>Analysis Complete 🎉</h2>
          <p>Based on your recent soil scan, here are your best crop options.</p>
        </div>
        
        {loading ? (
             <div style={{textAlign:'center', padding:'40px'}}>Loading latest analysis...</div>
        ) : !result ? (
             <div style={{textAlign:'center', padding:'40px'}}>You have not run any soil scans yet.</div>
        ) : (
          <div className="two-col" style={{gridTemplateColumns:'1fr 1fr'}}>
            <div className="card">
              <div style={{borderBottom:'1px solid var(--border)',paddingBottom:'16px',marginBottom:'20px'}}>
                <h3 style={{color:'var(--text-light)',fontSize:'0.9rem',textTransform:'uppercase',letterSpacing:'1px',marginBottom:'8px'}}>Primary Match</h3>
                <div style={{display:'flex',alignItems:'baseline',gap:'10px'}}>
                  <h2 style={{fontSize:'2.5rem',color:'var(--green-dark)'}}>{normalizeSoilType(result.soil_type)}</h2>
                </div>
                <div className="badge badge-green mt-8">{Number(result.confidence)}% Confidence Match</div>
                <p style={{fontSize:'0.85rem',color:'var(--text-light)',marginTop:'10px',display:'flex',gap:'6px'}}>
                  <span>📅</span> Analyzed on {(() => {
                    const date = new Date(result.created_at);
                    const day = date.getDate().toString().padStart(2, '0');
                    const month = (date.getMonth() + 1).toString().padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                  })()}
                </p>
              </div>
              <div style={{background:'var(--bg-light)',padding:'20px',borderRadius:'12px'}}>
                {(() => {
                  const profile = nutrientProfiles[result.soil_type] || { moisture: 'Moderate', nitrogen: 'Moderate', phosphorus: 'Moderate', potassium: 'Moderate' };
                  return (
                    <>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',color:'var(--text-light)'}}><span>Moisture Level</span><span style={{color:'var(--text-dark)',fontWeight:600}}>{profile.moisture}</span></div>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',color:'var(--text-light)'}}><span>Nitrogen (N)</span><span style={{color:'var(--text-dark)',fontWeight:600}}>{profile.nitrogen}</span></div>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',color:'var(--text-light)'}}><span>Phosphorus (P)</span><span style={{color:'var(--text-dark)',fontWeight:600}}>{profile.phosphorus}</span></div>
                      <div style={{display:'flex',justifyContent:'space-between',color:'var(--text-light)'}}><span>Potassium (K)</span><span style={{color:'var(--text-dark)',fontWeight:600}}>{profile.potassium}</span></div>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="card">
              <h3>Crop Recommendations</h3>
              <p style={{color:'var(--text-light)',marginBottom:'20px',fontSize:'0.9rem'}}>Based on current AGMARK trends in your region.</p>
              <div className="recommendation-list">
                {result.recommendations.map((rec, i) => (
                  <div key={i} className="rec-item" style={{display:'flex',alignItems:'center',gap:'16px',padding:'16px',border:'1px solid var(--border)',borderRadius:'12px',marginBottom:'12px'}}>
                    <div style={{fontSize:'2.5rem'}}>{getCropIcon(rec)}</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:'1.1rem'}}>{rec}</div>
                      <div style={{color:'var(--green-med)',fontSize:'0.85rem',fontWeight:600}}>Highly Suitable</div>
                    </div>
                    <button className="btn btn-sm btn-primary" onClick={() => goTo('my-listings')}>List Now</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AiResults;
