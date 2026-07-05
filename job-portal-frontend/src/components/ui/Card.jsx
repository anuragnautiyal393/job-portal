import React from "react";

// Generic card shell matching the border/shadow treatment already used
// throughout the app (CompanyCard, JobCard, AuthCard, etc.).
const Card = ({ children, className = "", padded = true, ...rest }) => {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 ${
        padded ? "p-5" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Card;
