import React from "react";

// One skeleton card mirrors the JobCard layout so the loading state
// doesn't cause a layout shift when real data arrives.
const JobSkeleton = () => {
  return (
    <div
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-3">
          <div className="h-4 w-3/5 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-3 w-2/5 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="h-6 w-16 rounded-full bg-slate-200 dark:bg-slate-700" />
      </div>

      <div className="mt-4 flex gap-2">
        <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
      </div>

      <div className="mt-4 flex gap-2">
        <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-700" />
      </div>
    </div>
  );
};

export const JobSkeletonGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, index) => (
      // eslint-disable-next-line react/no-array-index-key
      <JobSkeleton key={index} />
    ))}
  </div>
);

export default JobSkeleton;
