import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import toast from "react-hot-toast";
import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
} from "../api/authService";
import { tokenStorage, setOnUnauthorized } from "../api/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Whenever axios receives a 401, drop the local session immediately.
  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
    });
  }, []);

  // On first load, if a token exists, hydrate the user via GET /auth/me.
  useEffect(() => {
    const bootstrap = async () => {
      const token = tokenStorage.get();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await getCurrentUser();



const { data } = response;

const parsedUser = data?.user ?? data?.data?.user ?? data?.data ?? data ?? null;

console.log("PARSED USER:", parsedUser);

setUser(parsedUser);
      } catch (error) {
        tokenStorage.clear();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await loginUser(credentials);
    const token = data?.token ?? data?.accessToken;
    const loggedInUser = data?.user ?? data?.data ?? null;
    if (token) tokenStorage.set(token);
    setUser(loggedInUser);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await registerUser(payload);
    const token = data?.token ?? data?.accessToken;
    const registeredUser = data?.user ?? data?.data ?? null;
    if (token) tokenStorage.set(token);
    if (registeredUser) setUser(registeredUser);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch (error) {
      // Even if the backend call fails, clear the local session.
    } finally {
      clearSession();
      toast.success("Logged out");
    }
  }, [clearSession]);

  const value = {
    user,
    setUser,
    isAuthenticated: Boolean(user),
    role: user?.role ?? null,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
