import { createContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Wrapped in useCallback to prevent infinite render loops
  const fetchUserProfile = useCallback(async () => {
    try {
      const { data } = await api.get("/users/me");
      setUser(data.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Auth session check failed:", error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]); // Now safe to include in dependency array

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, setIsAuthenticated, loading, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};