/**
 * Authentication Context
 * Manages user authentication state and provides auth methods throughout the app
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/authService';
import { userService } from '@/services/userService';
import { getAuthToken, removeAuthToken } from '@/lib/api';
import { ChangePasswordDialog } from '@/components/auth/ChangePasswordDialog';
import type { User, LoginRequest } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  mustChangePassword: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  clearMustChangePassword: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const navigate = useNavigate();

  // Check if user is already logged in on mount and fetch user data
  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (token) {
        try {
          // Fetch current user data
          const userData = await userService.getCurrentUser();
          setUser(userData);
        } catch (error) {
          console.error('Failed to fetch user data:', error);
          // Token might be invalid, clear it
          removeAuthToken();
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (credentials: LoginRequest): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await authService.login(credentials);

      // Token is automatically stored by authService
      // Fetch the actual user data from the backend
      const userData = await userService.getCurrentUser();
      setUser(userData);

      // Check if user must change password
      if (response.must_change_password) {
        setMustChangePassword(true);
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setMustChangePassword(false);
      removeAuthToken();
      navigate('/');
    }
  };

  const clearMustChangePassword = () => {
    setMustChangePassword(false);
    navigate('/dashboard');
  };

  const handlePasswordChanged = () => {
    clearMustChangePassword();
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user || !!getAuthToken(),
    isLoading,
    mustChangePassword,
    login,
    logout,
    setUser,
    clearMustChangePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <ChangePasswordDialog
        open={mustChangePassword}
        onPasswordChanged={handlePasswordChanged}
        isForced={true}
      />
    </AuthContext.Provider>
  );
};
