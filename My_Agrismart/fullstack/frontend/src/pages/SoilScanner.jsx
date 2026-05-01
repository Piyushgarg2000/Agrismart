import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAppContext } from '../context/AppContext';
import { fetchApi } from '../utils/api';

const SoilScanner = () => {
  const { goTo, showToast } = useAppContext();
  const [scanning, setScanning] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisStep, setAnalysisStep] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('File size exceeds 5MB', 'error');
        return;
      }
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      showToast('Image uploaded! Ready for analysis. ✅');
    }
  };

  const runScan = async () => {
    if (!selectedImage) {
      showToast('Please upload a soil image first', 'warn');
      return;
    }

    setScanning(true);
    setAnalysisStep('Uploading image to AI model...');
    showToast('Processing image with AI Model…');

    try {
      // Read the file as ArrayBuffer and send as raw binary data
      const arrayBuffer = await selectedImage.arrayBuffer();
      const binaryData = new Uint8Array(arrayBuffer);

      setAnalysisStep('Analyzing soil texture and color...');

      // Call the backend prediction API with raw binary data
      const response = await fetch('/api/soil/predict', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/octet-stream',
        },
        body: binaryData
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Prediction failed');
      }

      setAnalysisStep('Generating crop recommendations...');

      // Save the analysis result
      await fetchApi('/soil', {
        method: 'POST',
        body: JSON.stringify({
          soil_type: result.soil_type,
          confidence: result.confidence,
          recommendations: result.recommendations,
          image_url: null,
        }),
      });

      setAnalysisStep('');
      showToast(`Soil Analysis complete! ${result.soil_type} soil detected with ${result.confidence}% confidence.`);
      goTo('ai-results');
    } catch (err) {
      console.error('Soil scan error:', err);
      setScanning(false);
      setAnalysisStep('');
      showToast(err.message || 'Analysis failed', 'error');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="soil-scanner" />
      <main className="dash-content">
        <div className="dash-header">
          <h2>AI Soil Scanner 🔬</h2>
          <p>Upload a clear photo of your soil. Our ML model identifies soil type and predicts best crops.</p>
        </div>

        <div className="card" style={{maxWidth:'700px', margin:'0 auto', overflow:'hidden'}}>
          <div className="scanner-ui" style={{border:'none', padding:0}}>
            {scanning ? (
              <div className="scan-overlay" style={{padding:'60px 40px', textAlign:'center'}}>
                <div className="scan-line"></div>
                <div style={{fontSize:'4rem', marginBottom:'20px'}}>🧪</div>
                <h3>Analyzing Soil Composition...</h3>
                <p style={{color:'var(--text-light)', marginTop:'10px'}}>{analysisStep || 'Identifying soil texture and nutrient profile.'}</p>
              </div>
            ) : (
              <div style={{padding:'40px'}}>
                <input 
                  type="file" 
                  id="soilUpload" 
                  hidden 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />
                
                {!previewUrl ? (
                  <label htmlFor="soilUpload" className="upload-box" style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'60px', border:'2px dashed var(--green-med)', borderRadius:'var(--radius)', background:'var(--green-pale)', cursor:'pointer', transition:'var(--transition)'}}>
                    <div style={{fontSize:'4rem', marginBottom:'16px'}}>📸</div>
                    <h3 style={{color:'var(--green-dark)'}}>Upload Soil Photo</h3>
                    <p style={{color:'var(--text-light)', textAlign:'center', marginTop:'10px'}}>Click to select or take a photo of your field soil.</p>
                  </label>
                ) : (
                  <div style={{textAlign:'center'}}>
                    <div style={{position:'relative', display:'inline-block'}}>
                      <img 
                        src={previewUrl} 
                        alt="Soil Preview" 
                        style={{width:'100%', maxWidth:'400px', borderRadius:'12px', boxShadow:'var(--shadow-lg)', marginBottom:'24px'}} 
                      />
                      <button 
                        onClick={() => { setSelectedImage(null); setPreviewUrl(null); }}
                        style={{position:'absolute', top:'-10px', right:'-10px', background:'var(--red)', color:'white', border:'none', borderRadius:'50%', width:'32px', height:'32px', cursor:'pointer', fontWeight:700}}
                      >
                        ×
                      </button>
                    </div>
                    <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                      <button className="btn btn-primary" style={{justifyContent:'center', fontSize:'1.1rem', padding:'16px'}} onClick={runScan}>
                        Start AI Analysis →
                      </button>
                      <label htmlFor="soilUpload" style={{fontSize:'0.9rem', color:'var(--green-dark)', cursor:'pointer', fontWeight:600}}>
                        Replace Image
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{maxWidth:'700px', margin:'30px auto'}}>
          <h3 style={{display:'flex', alignItems:'center', gap:'10px'}}>
             <span style={{fontSize:'1.3rem'}}>💡</span> Guidelines for accurate scan
          </h3>
          <ul style={{marginTop:'20px', color:'var(--text-light)', paddingLeft:'20px', lineHeight:1.8, fontSize:'0.95rem'}}>
            <li>Ensure the soil sample is under <strong>natural sunlight</strong>.</li>
            <li>Avoid <strong>shadows</strong> or debris (roots, plastic) in the frame.</li>
            <li>Take the photo exactly <strong>1-2 feet</strong> above the ground.</li>
            <li>Use a <strong>high-resolution</strong> camera for better texture detection.</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default SoilScanner;
