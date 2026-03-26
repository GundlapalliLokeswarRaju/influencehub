import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth, UserRole } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

/**
 * Wraps a route and only renders children if the logged-in user has one
 * of the allowedRoles. Otherwise, redirects appropriately.
 */
export function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo,
}: ProtectedRouteProps) {
  const { user } = useAuth();
  const location = useLocation();

  // Not logged in → send to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role
  if (!allowedRoles.includes(user.role)) {
    // Redirect to the "correct" dashboard for their role
    if (redirectTo) return <Navigate to={redirectTo} replace />;

    if (user.role === "admin") return <Navigate to="/dashboard/admin" replace />;
    if (user.role === "business") return <Navigate to="/dashboard/influencer" replace />;
    if (user.role === "influencer") return <Navigate to="/dashboard/business" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
