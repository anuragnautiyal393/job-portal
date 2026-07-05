import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";
import AuthCard from "../../components/auth/AuthCard.jsx";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import Loader from "../../components/common/Loader.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { emailRules } from "../../utils/validators.js";

// NOTE: The backend does not currently expose a password-reset endpoint
// (only POST /auth/register, POST /auth/login, POST /auth/logout, and
// GET /auth/me are available). This page is intentionally frontend-only:
// it validates the email and shows a confirmation state, but does not call
// the API. Wire the onSubmit handler up to a real endpoint (e.g.
// POST /auth/forgot-password) once the backend adds one — everything else
// on this page is already production-ready.
const ForgotPassword = () => {
  const { isAuthenticated, loading } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (formValues) => {
    // Simulated latency so the UI feels real without an actual API call.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubmittedEmail(formValues.email);
    setSubmitted(true);
  };

  return (
    <AuthCard
      title="Forgot password"
      subtitle="Enter your email and we'll send you a reset link"
    >
      {submitted ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            If an account exists for{" "}
            <span className="font-medium text-slate-800 dark:text-slate-100">
              {submittedEmail}
            </span>
            , a password reset link is on its way.
          </p>
          <Link
            to="/login"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email", emailRules)}
          />

          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Send reset link
          </Button>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Remembered your password?{" "}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Log in
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
};

export default ForgotPassword;
