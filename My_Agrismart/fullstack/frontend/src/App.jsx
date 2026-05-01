import React, { useState } from 'react';
import { useAppContext } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import Modal from './components/Modal';

// Pages
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import FarmerDashboard from './pages/FarmerDashboard';
import SoilScanner from './pages/SoilScanner';
import AiResults from './pages/AiResults';
import MyListings from './pages/MyListings';
import FarmerOrders from './pages/FarmerOrders';
import Marketplace from './pages/Marketplace';
import CropDetail from './pages/CropDetail';
import BuyerDashboard from './pages/BuyerDashboard';
import BuyerOrders from './pages/BuyerOrders';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminListings from './pages/AdminListings';
import AdminOrders from './pages/AdminOrders';
import AdminDeliveryAgents from './pages/AdminDeliveryAgents';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import GovernmentSchemes from './pages/GovernmentSchemes';

function App() {
  const { currentPage, toasts, navKey } = useAppContext();
  const [modalContent, setModalContent] = useState(null);

  const renderPage = () => {
    switch (currentPage) {
      case 'landing': return <Landing key={navKey} />;
      case 'register': return <Register key={navKey} />;
      case 'login': return <Login key={navKey} />;
      case 'profile': return <Profile key={navKey} />;
      case 'notifications': return <Notifications key={navKey} />;
      case 'government-schemes': return <GovernmentSchemes key={navKey} />;
      case 'farmer-dashboard': return <FarmerDashboard key={navKey} />;
      case 'soil-scanner': return <SoilScanner key={navKey} />;
      case 'ai-results': return <AiResults key={navKey} />;
      case 'my-listings': return <MyListings key={navKey} setModalContent={setModalContent} />;
      case 'farmer-orders': return <FarmerOrders key={navKey} />;
      case 'marketplace': return <Marketplace key={navKey} />;
      case 'crop-detail': return <CropDetail key={navKey} setModalContent={setModalContent} />;
      case 'buyer-dashboard': return <BuyerDashboard key={navKey} />;
      case 'buyer-orders': return <BuyerOrders key={navKey} />;
      case 'admin-dashboard': return <AdminDashboard key={navKey} />;
      case 'admin-users': return <AdminUsers key={navKey} />;
      case 'admin-listings': return <AdminListings key={navKey} />;
      case 'admin-orders': return <AdminOrders key={navKey} />;
      case 'admin-delivery-agents': return <AdminDeliveryAgents key={navKey} />;
      case 'forgot-password': return <ForgotPassword key={navKey} />;
      default: return <Landing key={navKey} />;
    }
  };

  return (
    <>
      <Navbar />
      
      <div className="toast-wrap">
        {toasts.map(t => (
          <Toast key={t.id} message={t.msg} type={t.type} />
        ))}
      </div>

      {modalContent && (
        <div id="modalContainer">
          <Modal onClose={() => setModalContent(null)}>
            {modalContent}
          </Modal>
        </div>
      )}

      <div className="page-container">
        {renderPage()}
      </div>

      {['landing'].includes(currentPage) && <Footer />}
    </>
  );
}

export default App;
