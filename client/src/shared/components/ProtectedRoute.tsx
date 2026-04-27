import { useEffect } from "react";
import type { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/hooks/useAuth";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireAdmin?: boolean;
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requireAuth = true,
  requireAdmin = false,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading) {
      // Check if authentication is required and user is not logged in
      if (requireAuth && !user) {
        navigate(redirectTo, {
          state: { from: location.pathname },
          replace: true,
        });
        return;
      }

      // Check if admin is required and user is not admin
      if (requireAdmin && (!user || user.role !== "admin")) {
        navigate("/dashboard", { replace: true });
        return;
      }
    }
  }, [
    user,
    isLoading,
    requireAuth,
    requireAdmin,
    navigate,
    redirectTo,
    location.pathname,
  ]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Checking Authentication...</div>
      </div>
    );
  }

  // Don't render children if authentication checks fail
  if (requireAuth && !user) {
    return null;
  }

  if (requireAdmin && (!user || user.role !== "admin")) {
    return null;
  }

  return <>{children}</>;
}
