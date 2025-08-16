import { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import type { UserRole } from "~backend/teams/types";

interface NavigationGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  requireAuth?: boolean;
  fallback?: ReactNode;
}

export default function NavigationGuard({ 
  children, 
  allowedRoles = [], 
  requireAuth = true,
  fallback = null 
}: NavigationGuardProps) {
  const { user, isAuthenticated } = useAuth();

  // Check authentication requirement
  if (requireAuth && !isAuthenticated) {
    return <>{fallback}</>;
  }

  // Check role requirement
  if (allowedRoles.length > 0 && user) {
    const hasAllowedRole = allowedRoles.includes(user.role);
    if (!hasAllowedRole) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}
