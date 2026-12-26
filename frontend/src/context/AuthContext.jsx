import { useEffect, useState } from 'react';
import authService from '../services/authService';
import { AuthContext } from './authContextValue';

// Provide authentication state and functions to child components.
export function AuthProvider({ children }) {
  // Store the currently authenticated user's details.
  const [user, setUser] = useState(null);

  // Track whether the initial authentication check is in progress.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Track whether the component is still mounted.
    let isMounted = true;

    // Restore the user's session when the application loads.
    const restoreSession = async () => {
      const token = localStorage.getItem('token');

      // Skip the session check if no stored token exists.
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        // Fetch the current user's details from the backend.
        const data = await authService.getCurrentUser();

        if (isMounted) {
          setUser(data.user || null);
        }
      } catch {
        // Clear the stored token if session restoration fails.
        localStorage.removeItem('token');

        if (isMounted) {
          setUser(null);
        }
      } finally {
        // Mark the authentication check as complete.
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    // Prevent state updates after the component unmounts.
    return () => {
      isMounted = false;
    };
  }, []);

  // Store the token and update the authenticated user's state.
  const login = (userData, token) => {
    if (token) {
      localStorage.setItem('token', token);
    }

    setUser(userData);
  };

  // Request logout and clear the local authentication state.
  const logout = async () => {
    try {
      await authService.logout();
    } catch {
    } finally {
      // Clear local authentication state even if the request fails.
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  return (
    // Make authentication state and actions available to child components.
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}