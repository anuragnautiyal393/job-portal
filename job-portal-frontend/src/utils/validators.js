// Shared validation rule objects for react-hook-form `register(name, rules)`.

export const nameRules = {
  required: "Name is required",
  minLength: { value: 2, message: "Name must be at least 2 characters" },
  maxLength: { value: 60, message: "Name must be under 60 characters" },
};

export const emailRules = {
  required: "Email is required",
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Enter a valid email address",
  },
};

export const passwordRules = {
  required: "Password is required",
  minLength: { value: 6, message: "Password must be at least 6 characters" },
};

export const makeConfirmPasswordRules = (getPasswordValue) => ({
  required: "Please confirm your password",
  validate: (value) =>
    value === getPasswordValue() || "Passwords do not match",
});

export const roleRules = {
  required: "Please select a role",
};

// ---- Job form validation (Create / Edit Job) ----

export const jobtitleRules = {
  required: "Job title is required",
  minLength: { value: 2, message: "title must be at least 2 characters" },
  maxLength: { value: 120, message: "title must be under 120 characters" },
};

export const jobCompanyRules = {
  required: "Company is required",
  maxLength: { value: 120, message: "Company must be under 120 characters" },
};

export const jobLocationRules = {
  required: "Location is required",
};

export const jobEmploymentTypeRules = {
  required: "Employment type is required",
};

export const jobDescriptionRules = {
  required: "Description is required",
  minLength: { value: 20, message: "Description must be at least 20 characters" },
};

export const jobSalaryRules = {
  min: { value: 0, message: "Salary cannot be negative" },
};

export const jobStatusRules = {
  required: "Status is required",
};