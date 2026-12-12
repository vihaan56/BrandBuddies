import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ROLES, userHasAnyPermission, userHasPermission } from '../../shared/rbac.js';
import { apiRequest } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [roleTemplates, setRoleTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiRequest('/api/auth/me');
      setUser(data.user || null);
      setSession(data.session || null);
      setRoleTemplates(data.roleTemplates || []);
      return data.user || null;
    } catch {
      setUser(null);
      setSession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setSession(null);
    }
  }, []);

  const can = useCallback((permission) => userHasPermission(user, permission), [user]);
  const canAny = useCallback((permissions) => userHasAnyPermission(user, permissions), [user]);
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        roleTemplates,
        loading,
        refreshAuth,
        logout,
        can,
        canAny,
        isSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
