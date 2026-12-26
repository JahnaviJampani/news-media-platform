import { useContext } from 'react';
import { AuthContext } from '../context/authContextValue';

// Custom hook for accessing the shared authentication context.
export function useAuth() {
  const context = useContext(AuthContext);

  // Ensure the hook is used within the AuthProvider.
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  // Return the authentication state and available actions.
  return context;
}