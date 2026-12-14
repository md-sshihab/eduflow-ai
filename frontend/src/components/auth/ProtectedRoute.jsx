import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("current_user") || "null");
  } catch {
    user = null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "teacher") {
      return <Navigate to="/teacher-dashboard" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return children || <Outlet />;
}
