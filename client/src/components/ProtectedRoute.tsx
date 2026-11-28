import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

// Guards routes that require authentication; optionally restricts by role.
export default function ProtectedRoute({ allowedRoles }: { allowedRoles?: string[] }) {
  const { user, accessToken } = useAppSelector((s) => s.auth);

  if (!accessToken || !user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.some((r) => user.roles.includes(r))) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
