import React from "react";
import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router-dom";
import FullScreenLoader from "./FullScreenLoader";

type ProtectedRouteProps = React.PropsWithChildren<{
  children: React.ReactElement;
  allowedRoles?: ('user' | 'creator' | 'admin')[];
}>;

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, authStatus, loading } = useAuth();

  if (loading) {
    console.log('ProtectedRoute: Auth is loading, showing FullScreenLoader.');
    return <FullScreenLoader />;
  }

  if (authStatus === 'UNAUTHENTICATED') {
    console.log('ProtectedRoute: User not authenticated, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  // Temporarily commenting out the role check to allow access for development.
  // This will let any logged-in user access any protected route.
  // if (allowedRoles && !allowedRoles.includes(user.role)) {
  //   console.log('ProtectedRoute: User role not allowed, redirecting to /unauthorized');
  //   return <Navigate to="/unauthorized" replace />; // Redirect to an unauthorized page
  // }

  return children;
};

export default ProtectedRoute;