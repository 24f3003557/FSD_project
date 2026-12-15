import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="py-24 text-center text-muted">Loading your campus…</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
