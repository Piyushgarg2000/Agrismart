import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const Marketplace = () => {
  const { goTo, showToast } = useAppContext();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cropsData, pricesData] = await Promise.all([
          fetchApi('/marketplace'),
          fetchApi('/marketplace/prices')
        ]);
        if (cropsData.success) {
          setCrops(Array.isArray(cropsData.data.listings) ? cropsData.data.listings : []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const renderStars = (rating) => {
    const r = parseInt(rating) || 5;
    return '⭐'.repeat(r);
  };

  const filteredCrops = crops.filter(c => 
    c.crop_name?.toLowerCase().includes(search.toLowerCase()) || 
    c.location?.toLowerCase().includes(search.toLowerCase()) ||
    c.first_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{background:'var(--cream)', minHeight:'100vh'}}>
      <div className="marketplace-container">
        {/* Marketplace Toolbar */}
        <div className="marketplace-toolbar">
          <div className="toolbar-header">
            <div>
              <h1 style={{fontSize:'2.2rem', marginBottom:'4px'}}>Marketplace</h1>
              <p style={{color:'var(--text-light)', fontSize:'0.95rem'}}>Direct from farmers, zero intermediaries.</p>
            </div>
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                placeholder="Search crops, farmers, regions..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
              />
            </div>
          </div>
          
          <div className="category-chips">
            <button 
              className={`btn btn-sm ${search === '' ? 'btn-primary' : 'btn-ghost'}`} 
              onClick={() => setSearch('')}
            >
              All Crops
            </button>
            {['Wheat', 'Rice', 'Cotton', 'Spices', 'Vegetables'].map(cat => (
              <button 
                key={cat} 
                className={`btn btn-sm ${search.toLowerCase() === cat.toLowerCase() ? 'btn-primary' : 'btn-ghost'}`} 
                onClick={() => setSearch(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
           <div style={{textAlign:'center', padding:'80px', background:'white', borderRadius:'16px'}}>
             <div style={{fontSize:'2rem', marginBottom:'16px'}}>🚛</div>
             <h3>Loading fresh produce...</h3>
           </div>
        ) : filteredCrops.length === 0 ? (
           <div style={{textAlign:'center', padding:'80px', background:'white', borderRadius:'16px'}}>
             <div style={{fontSize:'3rem', marginBottom:'16px'}}>🔍</div>
             <h3>No matching crops found</h3>
             <p style={{color:'var(--text-light)'}}>Try adjusting your search or filters.</p>
           </div>
        ) : (
          <div className="product-grid">
            {filteredCrops.map((crop) => (
              <div 
                key={crop.crop_id} 
                className="product-card" 
                onClick={() => goTo('crop-detail', crop.crop_id)}
              >
                <div className="p-img">
                   {crop.crop_name.includes('Wheat') ? '🌾' : 
                    crop.crop_name.includes('Rice') ? '🍚' :
                    crop.crop_name.includes('Maize') ? '🌽' : '📦'}
                </div>
                <div className="p-content">
                  <div className="p-tag" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <span style={{letterSpacing:'1px'}}>{renderStars(crop.quality)}</span>
                    <span className="badge badge-green" style={{fontSize:'0.6rem'}}>Verified</span>
                  </div>
                  <div style={{fontSize:'0.85rem', color:'var(--green-dark)', fontWeight:700, marginBottom:'4px', opacity:0.8}}>FARMER: {crop.first_name?.toUpperCase()} {crop.last_name?.toUpperCase()}</div>
                  <div className="p-title" style={{fontSize:'1.3rem', marginBottom:'8px'}}>{crop.crop_name}</div>
                  <div className="p-meta">
                    <span>📍 {crop.location || 'India'}</span>
                    <span>•</span>
                    <span>📦 {Number(crop.quantity).toLocaleString()} kg</span>
                  </div>
                  <div className="p-price" style={{marginBottom:'4px'}}>
                    ₹{Number(crop.price).toLocaleString()} <span>/ qtl</span>
                  </div>
                  
                  {crop.agmark_ref && (
                    <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginBottom:'16px', display:'flex', alignItems:'center', gap:'6px'}}>
                      <span style={{background:'var(--blue-light)', color:'var(--blue)', padding:'2px 6px', borderRadius:'4px', fontWeight:700, fontSize:'0.7rem'}}>MSP: ₹{Number(crop.agmark_ref).toLocaleString()}</span>
                      <span style={{color: parseFloat(crop.deviation) > 0 ? 'var(--green-dark)' : 'var(--red)', fontWeight:600}}>
                        ({crop.deviation || '0%'} above)
                      </span>
                    </div>
                  )}

                  <button 
                    className="btn btn-primary btn-sm" 
                    style={{width:'100%', justifyContent:'center'}}
                    onClick={(e) => { e.stopPropagation(); goTo('crop-detail', crop.crop_id); }}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
