import React from "react";
import { FiBriefcase } from "react-icons/fi";
import Button from "../ui/Button.jsx";

// Shown when GET /jobs returns zero results, or when the client-side
// search/filter leaves nothing to display.
const EmptyJobs = ({
  title = "No jobs found",
  message = "Try adjusting your search or filters.",
  onReset,
  showReset = false,
}) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <FiBriefcase size={24} />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
        {title}
      </h3>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {message}
      </p>
      {showReset && onReset && (
        <Button variant="outline" size="sm" onClick={onReset}>
          Clear filters
        </Button>
      )}
    </div>
  );
};

export default EmptyJobs;
