import { Navigate } from "react-router-dom";
import { Layout } from "./Layout";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const token = localStorage.getItem('auth_token');
  
  if (!token) {
    return <Navigate to="/auth" replace />;
  }

  return <Layout>{children}</Layout>;
};
