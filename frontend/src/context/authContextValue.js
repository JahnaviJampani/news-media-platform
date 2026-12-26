import { createContext } from 'react';

// Create a shared context for authentication state and actions.
// The default value is null until a provider supplies the context value.
export const AuthContext = createContext(null);