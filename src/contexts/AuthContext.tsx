import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { PermissionKey, ShelterSubtype, UserAccount, UserRole } from '@/types';
import { ROLE_PERMISSIONS_MAP } from '@/data/mockUsers';
import { AUTH_STORAGE_KEY } from '@/services/storageService';
import { useAegisStore } from './AegisStoreContext';
import { generateId } from '@/utils/formatters';

interface AuthSession {
  userId: string;
}

interface AuthContextValue {
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, expectedRole?: UserRole, subtype?: ShelterSubtype) => { ok: boolean; error?: string; user?: UserAccount };
  loginDemo: (role: UserRole, subtype?: ShelterSubtype) => UserAccount | null;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role: UserRole;
    shelterSubtype?: ShelterSubtype;
    organizationName?: string;
    city?: string;
  }) => UserAccount;
  updateCurrentProfile: (updates: Partial<UserAccount>) => void;
  switchShelterSubtype: (subtype: ShelterSubtype) => void;
  logout: () => void;
  hasPermission: (perm: PermissionKey) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { users, upsertUser, addAuditLog } = useAegisStore();

  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  });

  const currentUser = useMemo(() => {
    if (!session) return null;
    return users.find((u) => u.id === session.userId) || null;
  }, [session, users]);

  const persistSession = (userId: string | null) => {
    if (userId) {
      const next = { userId };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      setSession(next);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setSession(null);
    }
  };

  const login: AuthContextValue['login'] = useCallback(
    (email, password, expectedRole, subtype) => {
      const matched = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!matched || matched.password !== password) {
        addAuditLog({
          actorName: email,
          actorRole: 'Unauthenticated',
          category: 'Failed Login',
          action: 'Failed Sign-In Attempt',
          targetEntity: email,
          details: 'Invalid email or password entered on portal login.',
        });
        return { ok: false, error: 'Invalid credentials. Try one of the demo credentials listed below.' };
      }
      if (expectedRole && matched.role !== expectedRole) {
        return {
          ok: false,
          error: `This account belongs to the ${matched.role.toUpperCase()} portal. Please switch portal tabs or use ${expectedRole} credentials.`,
        };
      }
      if (expectedRole === 'shelter' && subtype && matched.shelterSubtype && matched.shelterSubtype !== subtype) {
        return {
          ok: false,
          error: `This shelter account is registered under "${matched.shelterSubtype}". Select the matching organization type.`,
        };
      }
      if (matched.status === 'suspended' || matched.status === 'inactive') {
        return { ok: false, error: `Account is currently ${matched.status}. Contact System Admin.` };
      }

      const updatedUser: UserAccount = {
        ...matched,
        lastActiveAt: new Date().toISOString(),
        loginHistory: [
          {
            id: generateId('LH'),
            timestamp: new Date().toISOString(),
            ipAddress: '127.0.0.1 (Local Demo)',
            device: navigator.userAgent.includes('Mobile') ? 'Mobile Browser' : 'Desktop Web',
            success: true,
          },
          ...matched.loginHistory.slice(0, 9),
        ],
      };
      upsertUser(updatedUser);
      persistSession(updatedUser.id);
      return { ok: true, user: updatedUser };
    },
    [users, upsertUser, addAuditLog]
  );

  const loginDemo: AuthContextValue['loginDemo'] = useCallback(
    (role, subtype) => {
      const matched = users.find((u) => {
        if (u.role !== role) return false;
        if (role === 'shelter' && subtype) return u.shelterSubtype === subtype;
        return true;
      });
      if (!matched) return null;
      persistSession(matched.id);
      addAuditLog({
        actorName: matched.name,
        actorRole: matched.role,
        category: 'Login Activity',
        action: 'Demo Portal Sign-In',
        targetEntity: matched.email,
        details: `Signed in via quick demo switcher (${matched.role}${matched.shelterSubtype ? `/${matched.shelterSubtype}` : ''}).`,
      });
      return matched;
    },
    [users, addAuditLog]
  );

  const registerAccount: AuthContextValue['registerAccount'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const newUser: UserAccount = {
        id: generateId('USR'),
        name: payload.name,
        email: payload.email,
        password: payload.password,
        phone: payload.phone,
        role: payload.role,
        shelterSubtype: payload.role === 'shelter' ? payload.shelterSubtype || 'rehab' : undefined,
        organizationName: payload.organizationName,
        organizationId:
          payload.role === 'hospital'
            ? 'hosp-1'
            : payload.role === 'shelter'
            ? payload.shelterSubtype === 'ngo'
              ? 'ngo-1'
              : payload.shelterSubtype === 'govt'
              ? 'govt-1'
              : 'rehab-1'
            : undefined,
        status: 'active',
        verified: payload.role === 'citizen',
        permissions: ROLE_PERMISSIONS_MAP[payload.role],
        address: {
          street: '',
          area: payload.city || 'Pune',
          city: payload.city || 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pinCode: '411001',
        },
        notificationPrefs: { inApp: true, email: true, sms: true, push: true, criticalOnly: false },
        createdAt: now,
        lastActiveAt: now,
        loginHistory: [{ id: generateId('LH'), timestamp: now, ipAddress: '127.0.0.1', device: 'Web Registration', success: true }],
      };
      upsertUser(newUser);
      persistSession(newUser.id);
      return newUser;
    },
    [upsertUser]
  );

  const updateCurrentProfile: AuthContextValue['updateCurrentProfile'] = useCallback(
    (updates) => {
      if (!currentUser) return;
      upsertUser({ ...currentUser, ...updates });
    },
    [currentUser, upsertUser]
  );

  const switchShelterSubtype = useCallback(
    (subtype: ShelterSubtype) => {
      const target = users.find((u) => u.role === 'shelter' && u.shelterSubtype === subtype);
      if (target) {
        persistSession(target.id);
      }
    },
    [users]
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, []);

  const hasPermission = useCallback(
    (perm: PermissionKey) => {
      if (!currentUser) return false;
      return currentUser.permissions.includes(perm);
    },
    [currentUser]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      login,
      loginDemo,
      registerAccount,
      updateCurrentProfile,
      switchShelterSubtype,
      logout,
      hasPermission,
    }),
    [currentUser, login, loginDemo, registerAccount, updateCurrentProfile, switchShelterSubtype, logout, hasPermission]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
