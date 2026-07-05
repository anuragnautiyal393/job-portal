import React from "react";
import Card from "../ui/Card.jsx";

// Generic metric card used across dashboard summaries (e.g. Total
// Applications, Saved Jobs, Profile Completion, Recent Applications count).
const StatCard = ({ icon: Icon, label, value, accent = "primary", footer }) => {
  const accentClasses = {
    primary: "bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400",
    green: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  };

  return (
    <Card className="flex items-start gap-4">
      {Icon && (
        <div className={`shrink-0 rounded-lg p-3 ${accentClasses[accent] || accentClasses.primary}`}>
          <Icon size={20} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100">
          {value}
        </p>
        {footer && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {footer}
          </p>
        )}
      </div>
    </Card>
  );
};

export default StatCard;
