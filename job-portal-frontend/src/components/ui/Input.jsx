import React, { forwardRef } from "react";

// Generic labeled input used across auth forms, profile forms, job forms, etc.
const Input = forwardRef(
  (
    {
      label,
      id,
      name,
      type = "text",
      error,
      helperText,
      className = "",
      containerClassName = "",
      ...rest
    },
    ref
  ) => {
    const inputId = id || name;

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900
            placeholder:text-slate-400 transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
            dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500
            ${error ? "border-red-500" : "border-slate-300 dark:border-slate-700"}
            ${className}`}
          {...rest}
        />
        {error ? (
          <p id={`${inputId}-error`} className="text-xs text-red-500">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
