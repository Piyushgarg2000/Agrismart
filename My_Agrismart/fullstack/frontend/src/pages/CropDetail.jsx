import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const CropDetail = ({ setModalContent }) => {
  const { goTo, showToast, activeCropId } = useAppContext();
  const [crop, setCrop] = useState(null);
  const [loading, setLoading] = useState(true);

  // Dynamic order placement variables
  const [orderQty, setOrderQty] = useState(0);

  useEffect(() => {
    if (!activeCropId) {
      goTo('marketplace');
      return;
    }

    const fetchDetail = async () => {
      try {
        const data = await fetchApi(`/marketplace/${activeCropId}`);
        if (data.success) {
          setCrop(data.data);
          setOrderQty(parseFloat(data.data.quantity)); // default to max
        }
      } catch (err) {
        showToast('Failed to load crop details', 'error');
        goTo('marketplace');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [activeCropId]);

  // Calculate amount (read-only): price is per qtl (100kg), so amount = (qty/100) * price
  const calculateAmount = (qty) => {
    if (!crop || !crop.price) return 0;
    return Number((parseFloat(qty) / 100) * crop.price).toFixed(2);
  };

  const handleBuyClick = () => {
    // Checkout logic modal - shows farmer's UPI ID and read-only amount
    const totalAmount = calculateAmount(orderQty);
    setModalContent(
      <>
        <div className="modal-header">
          <h3>Checkout - Confirm Order</h3>
          <button className="modal-close" onClick={() => setModalContent(null)}>×</button>
        </div>
        <div className="modal-form">
          <div style={{background:'var(--bg-light)',padding:'16px',borderRadius:'8px',marginBottom:'20px'}}>
            <div className="flex-between mb-8">
              <span style={{fontWeight:600}}>{crop.crop_name}</span>
              <span>₹{Number(crop.price).toLocaleString()} / qtl</span>
            </div>
            <div className="flex-between" style={{fontSize:'0.85rem',color:'var(--text-light)'}}>
              <span>Farmer: {crop.first_name} {crop.last_name}</span>
              <span>Location: {crop.location || 'India'}</span>
            </div>
          </div>
          
          <div className="form-group">
            <label>Quantity to Buy (kg)</label>
            <input type="number" max={crop.quantity} value={orderQty} onChange={(e) => setOrderQty(e.target.value)} />
          </div>

          {/* Farmer's UPI ID - Read only display */}
          <div className="form-group">
            <label>Farmer's UPI ID (for payment)</label>
            <input type="text" value={crop.upi_id || 'Not provided'} readOnly style={{background:'var(--bg-light)', color:'var(--text-dark)'}} />
            <small style={{color:'var(--text-light)', fontSize:'0.75rem'}}>Payment will be sent to this UPI ID</small>
          </div>

          {/* Read-only amount - cannot be changed */}
          <div style={{borderTop:'1px solid var(--border)',paddingTop:'16px',marginTop:'8px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div style={{fontSize:'1.1rem',fontWeight:700}}>Total Amount:</div>
            <div style={{fontSize:'1.3rem',color:'var(--green-dark)',fontWeight:800}}>
              ₹{Number(totalAmount).toLocaleString()}
            </div>
          </div>
          <p style={{fontSize:'0.75rem',color:'var(--text-light)',textAlign:'center',margin:'10px 0'}}>
            Payment will be sent to farmer's UPI ID after you confirm receipt.
          </p>
          <button className="btn btn-primary" style={{justifyContent:'center',width:'100%'}} 
            onClick={async () => {
              try {
                if (!crop.upi_id || crop.upi_id.trim().length === 0) {
                  showToast('Farmer has not provided UPI ID. Cannot place order.', 'error');
                  return;
                }

                await fetchApi('/orders', {
                  method: 'POST',
                  body: JSON.stringify({ cropId: crop.crop_id, quantity: orderQty })
                });
                setModalContent(null);
                showToast(`Order Confirmed for ${orderQty}kg of ${crop.crop_name}!`);
                setTimeout(() => goTo('buyer-orders'), 1000);
              } catch(err) {
                 showToast(err.message, 'error');
              }
            }}>
            Place Order
          </button>
        </div>
      </>
    );
  };

  if (loading) return <div style={{padding:'100px',textAlign:'center'}}>Loading crop details...</div>;
  if (!crop) return null;

  return (
    <div style={{background:'var(--cream)',minHeight:'100vh',padding:'40px 5%'}}>
      <div style={{maxWidth:'1200px',margin:'0 auto'}}>
        <button className="btn btn-ghost btn-sm mb-16" onClick={() => goTo('marketplace')}>← Back to Marketplace</button>
        
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'40px',background:'white',padding:'40px',borderRadius:'24px',boxShadow:'var(--shadow-sm)'}}>
          <div style={{background:'var(--green-pale)',borderRadius:'16px',minHeight:'400px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'6rem'}}>
            {crop.crop_name.includes('Wheat') ? '🌾' : crop.crop_name.includes('Maize') ? '🌽' : '📦'}
          </div>
          <div>
            <div className="badge badge-green mb-16">AGMARK Verified</div>
            <h1 style={{fontSize:'2.5rem',color:'var(--text-dark)',marginBottom:'10px'}}>{crop.crop_name}</h1>
            
            <div style={{display:'flex', alignItems:'center', gap:'12px', marginBottom:'20px'}}>
              <div style={{fontSize:'1.2rem', letterSpacing:'2px'}}>{'⭐'.repeat(crop.quality || 5)}</div>
              <div className="badge badge-green">Verified Farmer</div>
            </div>

            <div style={{fontSize:'2.5rem',fontWeight:900,color:'var(--green-dark)',marginBottom:'8px'}}>
              ₹{Number(crop.price).toLocaleString()} <span style={{fontSize:'1.2rem',color:'var(--text-light)',fontWeight:500}}>/ qtl</span>
            </div>

            {crop.agmark_ref && (
              <div style={{background:'var(--blue-light)', color:'var(--blue)', padding:'12px 20px', borderRadius:'12px', marginBottom:'24px', display:'inline-flex', alignItems:'center', gap:'10px'}}>
                <span style={{fontWeight:700}}>Government MSP: ₹{Number(crop.agmark_ref).toLocaleString()}</span>
                <span style={{background:'rgba(255,255,255,0.5)', padding:'2px 8px', borderRadius:'6px', fontSize:'0.85rem', fontWeight:800}}>
                   {crop.deviation} above MSP
                </span>
              </div>
            )}
            
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'20px',marginBottom:'30px',paddingBottom:'30px',borderBottom:'1px solid var(--border)'}}>
              <div>
                <div style={{color:'var(--text-light)',fontSize:'0.85rem',marginBottom:'4px'}}>Farmer</div>
                <div style={{fontWeight:600}}>{crop.first_name} {crop.last_name}</div>
              </div>
              <div>
                <div style={{color:'var(--text-light)',fontSize:'0.85rem',marginBottom:'4px'}}>Location</div>
                <div style={{fontWeight:600}}>📍 {crop.location || 'India'}</div>
              </div>
              <div>
                <div style={{color:'var(--text-light)',fontSize:'0.85rem',marginBottom:'4px'}}>Quality Rating</div>
                <div style={{fontWeight:600, color:'var(--gold)', fontSize:'1.1rem'}}>{'⭐'.repeat(crop.quality || 5)}</div>
              </div>
              <div>
                <div style={{color:'var(--text-light)',fontSize:'0.85rem',marginBottom:'4px'}}>Available Stock</div>
                <div style={{fontWeight:600}}>{Number(crop.quantity).toLocaleString()} kg</div>
              </div>
            </div>

            <h3 style={{marginBottom:'10px'}}>About this crop</h3>
            <p style={{color:'var(--text-light)',lineHeight:1.6,marginBottom:'30px'}}>
              {crop.description || 'No description provided by the farmer.'}
            </p>

            <div style={{display:'flex',gap:'16px'}}>
              <button className="btn btn-primary" style={{flex:1,justifyContent:'center',fontSize:'1.1rem'}} onClick={handleBuyClick}>Buy Now</button>
              <button className="btn btn-ghost" style={{padding:'0 24px',fontSize:'1.5rem'}}>💬</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropDetail;
