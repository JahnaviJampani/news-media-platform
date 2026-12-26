
import axios from 'axios';

// Creates a reusable Axios instance for communicating with the backend API.
const api = axios.create({
  // Uses the deployed API URL or falls back to the local development server.
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  
  // Allows cookies to be included with cross-origin requests.
  withCredentials: true,

  // Sets JSON as the default request content type.
  headers: {
    'Content-Type': 'application/json',
  },
});

// Adds the stored authentication token to outgoing API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    // Attaches the token using the Bearer authentication scheme.
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
