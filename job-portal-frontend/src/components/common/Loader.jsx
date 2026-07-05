import React from "react";

const SIZE_MAP = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-2",
  lg: "h-12 w-12 border-[3px]",
};

// Simple, dependency-free spinner. Use `fullScreen` for page-level loading.
const Loader = ({ size = "md", fullScreen = false, label = "Loading..." }) => {
  const spinner = (
    <div
      role="status"
      aria-label={label}
      className={`animate-spin rounded-full border-primary-600 border-t-transparent
        ${SIZE_MAP[size] || SIZE_MAP.md}`}
    />
  );

  if (fullScreen) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-surface-dark">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
