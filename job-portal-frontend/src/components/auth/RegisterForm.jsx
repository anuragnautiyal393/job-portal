import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  nameRules,
  emailRules,
  passwordRules,
  makeConfirmPasswordRules,
  roleRules,
} from "../../utils/validators.js";

const getRedirectPath = (role) => {
  if (role === "recruiter") return "/dashboard/my-jobs";
  return "/dashboard";
};

// Normalizes whatever error shape the backend sends into a single message
// and, when present, a { fieldName: message } map for inline field errors.
// Handles common Express/Mongoose validation error shapes:
//   { message: "Email already in use" }
//   { error: "Email already in use" }
//   { errors: { email: "Email already in use" } }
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
      ? "Could not create account"
      : "Please fix the errors below");

  return { message, fieldErrors };
};

const KNOWN_FIELDS = ["name", "email", "password", "role"];

const RegisterForm = () => {
  const [submitError, setSubmitError] = useState("");
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur", defaultValues: { role: "jobSeeker" } });

  const password = watch("password");
  const selectedRole = watch("role");

  const onSubmit = async (formValues) => {
    setSubmitError("");
    try {
      // Payload matches backend contract exactly: { name, email, password, role }
     const data = await registerUser(formValues);
      const role = data?.user?.role ?? data?.data?.role ?? formValues.role;
      toast.success("Account created");
      navigate(getRedirectPath(role), { replace: true });
    } catch (error) {
      const { message, fieldErrors } = parseAuthError(error);

      let mappedAny = false;
      Object.entries(fieldErrors).forEach(([field, msg]) => {
        if (KNOWN_FIELDS.includes(field)) {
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
        label="Full name"
        type="text"
        autoComplete="name"
        placeholder="Jane Doe"
        error={errors.name?.message}
        {...register("name", nameRules)}
      />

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
        autoComplete="new-password"
        placeholder="At least 6 characters"
        error={errors.password?.message}
        {...register("password", passwordRules)}
      />

      <Input
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", makeConfirmPasswordRules(() => password))}
      />

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          I am a
        </span>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="radio"
              value="jobSeeker"
              className="h-4 w-4 text-primary-600 focus-visible:ring-primary-500"
              {...register("role", roleRules)}
            />
            Job seeker
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="radio"
              value="recruiter"
              className="h-4 w-4 text-primary-600 focus-visible:ring-primary-500"
              {...register("role", roleRules)}
            />
            Recruiter
          </label>
        </div>
        {errors.role && (
          <p className="text-xs text-red-500">{errors.role.message}</p>
        )}
      </div>
      {selectedRole === "recruiter" && (
  <Input
    label="Company Name"
    placeholder="Enter company name"
    error={errors.companyName?.message}
    {...register("companyName", {
      required: "Company name is required for recruiters",
    })}
  />
)}

      {submitError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400"
        >
          {submitError}
        </p>
      )}

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        Create account
      </Button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
          Log in
        </Link>
      </p>
    </form>
  );
};

export default RegisterForm;
