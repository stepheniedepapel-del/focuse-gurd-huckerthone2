import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import ApiService from '../services/apiService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await SecureStore.getItemAsync('focusguard_user');
      const storedToken = await SecureStore.getItemAsync('focusguard_token');

      if (storedUser && storedToken) {
        setUser({ ...JSON.parse(storedUser), token: storedToken });
      }
    } catch (err) {
      console.error('Error loading user:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (machineId, orgKey) => {
    try {
      const api = new ApiService();
      const response = await api.agentLogin(machineId, orgKey);

      await SecureStore.setItemAsync('focusguard_user', JSON.stringify(response.user));
      await SecureStore.setItemAsync('focusguard_token', response.token);
      await SecureStore.setItemAsync('focusguard_org_key', orgKey);

      setUser({ ...response.user, token: response.token });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('focusguard_user');
    await SecureStore.deleteItemAsync('focusguard_token');
    await SecureStore.deleteItemAsync('focusguard_org_key');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
