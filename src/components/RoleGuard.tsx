import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppRole, canAccess } from "@/lib/rbac";

interface RoleGuardProps {
  role: AppRole;
  children: React.ReactNode;
}

/**
 * Wraps a route — if the current user's role cannot access the current path,
 * redirects to /app/forbidden instead of rendering children.
 */
export function RoleGuard({ role, children }: RoleGuardProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  useEffect(() => {
    if (!canAccess(role, pathname)) {
      navigate("/app/forbidden", { replace: true });
    }
  }, [role, pathname, navigate]);

  if (!canAccess(role, pathname)) return null;
  return <>{children}</>;
}
