import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

const ROLE_HOME: Record<UserRole, string> = {
  citizen: '/citizen/dashboard',
  hospital: '/hospital/dashboard',
  shelter: '/shelter/dashboard',
  admin: '/admin/dashboard',
  responder: '/responder/dashboard',
};

export const ProtectedRoute: React.FC<{
  allowedRoles: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { isAuthenticated, currentUser } = useAuth();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to={`/login?role=${allowedRoles[0]}`} replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={ROLE_HOME[currentUser.role]} replace />;
  }

  return <>{children}</>;
};
