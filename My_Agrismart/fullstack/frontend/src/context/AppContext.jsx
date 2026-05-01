import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchApi } from '../utils/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState('landing');
  const [pageHistory, setPageHistory] = useState([]);
  const [role, setRole] = useState(null); // 'farmer', 'buyer', 'admin', or null
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [loadingContext, setLoadingContext] = useState(true);
  const [activeCropId, setActiveCropId] = useState(null);
const [unreadCount, setUnreadCount] = useState(0);
  const [navKey, setNavKey] = useState(0); // Forces page remount on navigation

  // Function to fetch unread notification count
  const fetchUnreadCount = async () => {
    try {
      const data = await fetchApi('/notifications/unread-count');
      if (data.success) {
        setUnreadCount(data.data.count);
      }
    } catch (err) {
      console.log('Failed to fetch unread count');
    }
  };

  useEffect(() => {
    // Attempt to load current user on app start
    const loadSession = async () => {
      try {
        const data = await fetchApi('/auth/me');
        if (data.success && data.user) {
          setUser(data.user);
          setRole(data.user.role);
          // Only auto-redirect if they are sitting on landing, login, or register
          if (['landing', 'login', 'register'].includes(currentPage)) {
            setCurrentPage(`${data.user.role}-dashboard`);
          }
          // Fetch unread notification count after successful login
          fetchUnreadCount();
        } else {
          setUser(null);
          setRole(null);
        }
      } catch (err) {
        console.log('No active session found.');
        setUser(null);
        setRole(null);
      } finally {
        setLoadingContext(false);
      }
    };
    loadSession();
  }, []);

const goTo = (page, params = null) => {
    setPageHistory(prev => [...prev, currentPage]);
    setCurrentPage(page);
    setNavKey(prev => prev + 1); // Increment to force page remount
    window.scrollTo(0, 0);
    if (page === 'crop-detail' && params) {
      setActiveCropId(params);
    }
  };

  const goBack = () => {
    if (pageHistory.length > 0) {
      const prevPage = pageHistory[pageHistory.length - 1];
      setPageHistory(prev => prev.slice(0, -1));
      setCurrentPage(prevPage);
      window.scrollTo(0, 0);
    }
  };

  const canGoBack = pageHistory.length > 0;

  const showToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const logout = async () => {
    try {
      await fetchApi('/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error(err);
    }
    setRole(null);
    setUser(null);
    showToast('Signed out. See you next time! 👋');
    setTimeout(() => goTo('landing'), 600);
  };

if (loadingContext) return null; // Prevent flicker before session check

return (
    <AppContext.Provider value={{
      currentPage, goTo, goBack, canGoBack, role, setRole, user, setUser, showToast, logout, toasts, activeCropId, unreadCount, fetchUnreadCount, navKey
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
