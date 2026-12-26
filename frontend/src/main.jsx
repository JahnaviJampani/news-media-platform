
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

import App from './App';
import { AuthProvider } from './context/AuthContext';

import './index.css';
import './styles/global.css';
import './styles/responsive.css';

// Initializes the React application and mounts it to the root HTML element.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Provides Google OAuth authentication throughout the application. */}
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      {/* Enables client-side navigation using React Router. */}
      <BrowserRouter>
        {/* Makes authentication state available to all application components. */}
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
