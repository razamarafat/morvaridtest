
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { api } from '../services/api';
import { secureStorage } from '../services/secureStorage';
import { User, Farm, Product, AppContextType } from '../types';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [logo, setLogo] = useState('/logo.png');
  const [farms, setFarms] = useState<Farm[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const refreshFarms = useCallback(async () => {
    try {
      const farmsData = await api.getFarms();
      setFarms(farmsData);
    } catch (error) {
      console.error('Failed to fetch farms:', error);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const productsData = await api.getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  }, []);

  const initApp = useCallback(async () => {
    try {
      // Get logo
      try {
        const logoData = await api.getLogo();
        if (logoData && logoData.logo) setLogo(logoData.logo);
      } catch {
        // Use default logo
      }

      // Check for existing token
      const token = secureStorage.getToken();
      if (token && !secureStorage.isTokenExpired(token)) {
        const user = await api.getCurrentUser();
        setCurrentUser(user);
        await Promise.all([refreshFarms(), refreshProducts()]);
      }
    } catch (error) {
      console.error('App initialization failed:', error);
      secureStorage.removeToken();
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshFarms, refreshProducts]);

  useEffect(() => {
    initApp();
  }, [initApp]);

  const login = async (username: string, password: string) => {
    try {
      const response = await api.login(username, password);
      secureStorage.setToken(response.token);
      setCurrentUser(response.user);
      await Promise.all([refreshFarms(), refreshProducts()]);
    } catch (error) {
      // Re-throw the error so the UI component (LoginScreen) can catch it
      // and update its state (e.g., show error message, stop loading spinner).
      throw error;
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Continue logout even if API call fails
    }
    secureStorage.removeToken();
    setCurrentUser(null);
    setFarms([]);
    setProducts([]);
  };

  const refreshUser = async () => {
    try {
      const user = await api.getCurrentUser();
      setCurrentUser(user);
    } catch (error) {
      console.error("Failed to refresh user", error);
      logout();
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isLoading,
        logo,
        farms,
        products,
        login,
        logout,
        refreshUser,
        refreshFarms,
        refreshProducts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
