const API_BASE_URL = '/api';

/**
 * Custom fetch wrapper to handle errors, json parsing, and importantly include credentials.
 */
export const fetchApi = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Includes cookies for auth
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  // If we are passing FormData (like for image uploads), we don't manually set Content-Type
  // so the browser automatically sets it with the correct boundary
  if (options.body instanceof FormData) {
    delete finalOptions.headers['Content-Type'];
  }

  try {
    const res = await fetch(url, finalOptions);
    const data = await res.json().catch(() => ({}));
    
    if (!res.ok) {
      throw new Error(data.message || `API Error: ${res.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
};
