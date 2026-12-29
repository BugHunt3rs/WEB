import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { ROUTES } from "@/constants/routes";

type AccessStatus = "UNAUTHENTICATED" | "FORBIDDEN" | "ALLOWED";

type ProtectedRouteProps = {
  requireOperationalRole?: boolean;
};

function getAccessStatus(
  isAuthenticated: boolean,
  requireOperationalRole: boolean,
  canMutate: boolean,
): AccessStatus {
  if (!isAuthenticated) {
    return "UNAUTHENTICATED";
  }

  if (requireOperationalRole && !canMutate) {
    return "FORBIDDEN";
  }

  return "ALLOWED";
}

export default function ProtectedRoute({
  requireOperationalRole = false,
}: ProtectedRouteProps) {
  const { isAuthenticated, canMutate } = useAuth();
  const accessStatus = getAccessStatus(
    isAuthenticated,
    requireOperationalRole,
    canMutate,
  );

  switch (accessStatus) {
    case "UNAUTHENTICATED":
      return <Navigate to={ROUTES.LOGIN} replace />;
    case "FORBIDDEN":
      return <Navigate to={ROUTES.CARGOS} replace />;
    case "ALLOWED":
      return <Outlet />;
  }
}
