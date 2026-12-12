import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08070f] text-zinc-400">
        Loading Fanverse...
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
