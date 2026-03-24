// src/context/AuthContext.jsx
import { createContext, useContext } from 'react';

export const AuthContext = createContext();

// Custom hook — use this instead of useContext(AuthContext) everywhere
export const useAuth = () => useContext(AuthContext);