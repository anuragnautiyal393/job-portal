import React from "react";
import { Navigate } from "react-router-dom";
import AuthCard from "../../components/auth/AuthCard.jsx";
import RegisterForm from "../../components/auth/RegisterForm.jsx";
import Loader from "../../components/common/Loader.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const getHomePath = (role) => {
  if (role === "recruiter") return "/dashboard/my-jobs";
  return "/dashboard";
};

const Register = () => {
  const { isAuthenticated, loading, role } = useAuth();

  // Still resolving GET /auth/me from a stored token.
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader />
      </div>
    );
  }

  // Already logged in: don't show the register page again.
  if (isAuthenticated) {
    return <Navigate to={getHomePath(role)} replace />;
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start your job search or find your next hire"
    >
      <RegisterForm />
    </AuthCard>
  );
};

export default Register;
