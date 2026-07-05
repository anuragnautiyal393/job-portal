import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import AuthCard from "../../components/auth/AuthCard.jsx";
import LoginForm from "../../components/auth/LoginForm.jsx";
import Loader from "../../components/common/Loader.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const getHomePath = (role) => {
  if (role === "recruiter") return "/dashboard/my-jobs";
  return "/dashboard";
};

const Login = () => {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  // Still resolving GET /auth/me from a stored token — avoid a flash of the
  // login form for someone who is actually already signed in.
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader />
      </div>
    );
  }

  // Already logged in: don't show the login page again.
  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || getHomePath(role);
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <AuthCard title="Log in" subtitle="Welcome back, enter your details below">
      <LoginForm />
    </AuthCard>
  );
};

export default Login;
