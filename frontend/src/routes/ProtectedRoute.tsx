import type { JSX } from "react";
import { Navigate } from "react-router-dom";
import type { Account } from "../types/Account"; // type Account đã có role.permissions

interface ProtectedRouteProps {
  element: JSX.Element;
  requirePermission?: {
    resource: string;
    action: "create" | "read" | "update" | "delete";
  };
}

const ProtectedRoute = ({
  element,
  requirePermission,
}: ProtectedRouteProps) => {
  const user: Account | null = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!user) return <Navigate to="/login" replace />;

  if (requirePermission) {
    const perm = user.role?.permissions?.find(
      (p) => p.resource === requirePermission.resource
    );

    if (!perm || !perm[requirePermission.action]) {
      return <Navigate to="/403" replace />;
    }
  }

  return element;
};

export default ProtectedRoute;
