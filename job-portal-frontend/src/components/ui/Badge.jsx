import React from "react";

// Shared status-pill colors. Covers job statuses (open/active/closed/draft)
// and application statuses (pending/reviewed/shortlisted/rejected/hired).
const TONE_STYLES = {
  green: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  red: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  purple: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const STATUS_TONE = {
  open: "green",
  active: "green",
  hired: "green",
  shortlisted: "blue",
  reviewed: "purple",
  pending: "amber",
  closed: "red",
  rejected: "red",
  draft: "slate",
};

// `tone` can be passed explicitly, or omitted to auto-derive from `status`.
const Badge = ({ children, status, tone, className = "" }) => {
  const resolvedTone =
    tone || STATUS_TONE[String(status ?? children).toLowerCase()] || "slate";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${TONE_STYLES[resolvedTone]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
