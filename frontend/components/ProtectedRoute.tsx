import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "~backend/teams/types";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: UserRole[];
  requireAuth?: boolean;
}

// Mock authentication state - in a real app, this would come from context
const mockAuthState = {
  isAuthenticated: true,
  user: {
    id: "demo-user-id",
    role: "media_buyer" as UserRole,
  }
};

export default function ProtectedRoute({ 
  children, 
  requiredRoles = [], 
  requireAuth = true 
}: ProtectedRouteProps) {
  const location = useLocation();

  // Check if user is authenticated
  if (requireAuth && !mockAuthState.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user has required role
  if (requiredRoles.length > 0 && mockAuthState.user) {
    const hasRequiredRole = requiredRoles.includes(mockAuthState.user.role);
    if (!hasRequiredRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
}
