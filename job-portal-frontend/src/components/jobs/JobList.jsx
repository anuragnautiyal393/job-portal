import React from "react";
import JobCard from "./JobCard.jsx";
import EmptyJobs from "./EmptyJobs.jsx";
import { JobSkeletonGrid } from "./JobSkeleton.jsx";

const JobList = ({ jobs, loading, hasActiveFilters, onClearFilters }) => {
  if (loading) {
    return <JobSkeletonGrid count={6} />;
  }

  if (!jobs || jobs.length === 0) {
    return (
      <EmptyJobs
        title={hasActiveFilters ? "No matching jobs" : "No jobs available"}
        message={
          hasActiveFilters
            ? "No jobs match your current search and filters."
            : "There are no job postings right now. Check back soon."
        }
        showReset={hasActiveFilters}
        onReset={onClearFilters}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job._id || job.id} job={job} />
      ))}
    </div>
  );
};

export default JobList;
