import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { emailRules, passwordRules } from "../../utils/validators.js";

// Sends the user to the right place after login based on their role.
// Falls back to wherever they were trying to go (ProtectedRoute sets this).
const getRedirectPath = (role, from) => {
  if (from) return from;
  if (role === "recruiter") return "/dashboard/my-jobs";
  if (role === "jobseeker") return "/dashboard";
  return "/dashboard";
};

// Normalizes whatever error shape the backend sends into a single message
// and, when present, a { fieldName: message } map for inline field errors.
// Handles common Express/Mongoose validation error shapes:
//   { message: "Invalid credentials" }
//   { error: "Invalid credentials" }
//   { errors: { email: "Email not found" } }
//   { errors: [{ path: "email", msg: "..." }] }
//   { errors: [{ field: "email", message: "..." }] }
const parseAuthError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};

  if (data?.errors) {
    if (Array.isArray(data.errors)) {
      data.errors.forEach((item) => {
        const field = item.path || item.param || item.field;
        const msg = item.msg || item.message;
        if (field && msg) fieldErrors[field] = msg;
      });
    } else if (typeof data.errors === "object") {
      Object.entries(data.errors).forEach(([field, msg]) => {
        fieldErrors[field] = typeof msg === "string" ? msg : msg?.message;
      });
    }
  }

  const message =
    data?.message ||
    data?.error ||
    (Object.keys(fieldErrors).length === 0
      ? "Invalid email or password"
      : "Please fix the errors below");

  return { message, fieldErrors };
};

const LoginForm = () => {
  const [submitError, setSubmitError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

  const onSubmit = async (formValues) => {
    setSubmitError("");
    try {
      // Payload matches backend contract exactly: { email, password }
      const data = await login({
        email: formValues.email,
        password: formValues.password,
      });
      const role = data?.user?.role ?? data?.data?.role;
      toast.success("Welcome back!");
      navigate(getRedirectPath(role, fromPath), { replace: true });
    } catch (error) {
      const { message, fieldErrors } = parseAuthError(error);

      let mappedAny = false;
      Object.entries(fieldErrors).forEach(([field, msg]) => {
        if (field === "email" || field === "password") {
          setError(field, { type: "server", message: msg });
          mappedAny = true;
        }
      });

      setSubmitError(mappedAny ? "" : message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email", emailRules)}
      />

      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password", passwordRules)}
      />

      <div className="flex justify-end">
        <Link
          to="/forgot-password"
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          Forgot password?
        </Link>
      </div>

      {submitError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400"
        >
          {submitError}
        </p>
      )}

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        Log in
      </Button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700">
          Sign up
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;
