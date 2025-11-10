import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react"; // A loading spinner

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // Show a loading spinner while we verify the token
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // If not authenticated and not loading, redirect to login
    return <Navigate to="/login" replace />;
  }

  // If authenticated, render the child route (e.g., UploadPage or ChatPage)
  return <Outlet />;
};

export default ProtectedRoute;
