import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('fitforge_token');
      if (token) {
        try {
          const { data } = await authService.getMe();
          setUser(data);
        } catch {
          localStorage.removeItem('fitforge_token');
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    localStorage.setItem('fitforge_token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}! 💪`);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await authService.register({ name, email, password });
    localStorage.setItem('fitforge_token', data.token);
    setUser(data.user);
    toast.success(`Welcome to FitForge, ${data.user.name}! 🔥`);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('fitforge_token');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedUser) => setUser(updatedUser);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
