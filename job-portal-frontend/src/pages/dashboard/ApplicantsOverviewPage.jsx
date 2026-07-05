import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiUsers, FiAlertCircle, FiBriefcase } from "react-icons/fi";
import jobService from "../../services/jobService.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { JobSkeletonGrid } from "../../components/jobs/JobSkeleton.jsx";

const extractJobs = (payload) => {
  if (!payload) return null;

  if (payload.title) return payload;

  if (payload.job?.title) return payload.job;

  if (payload.data?.title) return payload.data;

  if (payload.data?.job?.title) return payload.data.job;

  return (
    payload.data?.job ??
    payload.job ??
    payload.data ??
    payload
  );
};
const getApplicantCount = (job) =>
  job.applicantsCount ?? job.applicantCount ?? job.applicants?.length ?? null;

// The applicants endpoint is per-job (GET /applications/:jobId/applicants),
// so this page lets a recruiter pick which of their jobs to review.
const ApplicantsOverviewPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await jobService.getMyJobs();
      setJobs(extractJobs(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load your jobs. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Applicants
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose a job to review its applicants.
        </p>
      </div>

      {loading && <JobSkeletonGrid count={4} />}

      {!loading && error && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={fetchJobs}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !error && jobs.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <FiBriefcase size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            No jobs posted yet
          </h3>
          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Post a job first, then applicants will show up here.
          </p>
        </Card>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => {
            const jobId = job._id || job.id;
            const applicantCount = getApplicantCount(job);

            return (
              <Card
                key={jobId}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                      {job.title}
                    </h3>
                    {job.status && <Badge status={job.status}>{job.status}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {job.company} • {job.location}
                    {applicantCount !== null && (
                      <> • {applicantCount} applicant{applicantCount === 1 ? "" : "s"}</>
                    )}
                  </p>
                </div>
                <Link to={`/dashboard/jobs/${jobId}/applicants`}>
                  <Button variant="outline" size="sm">
                    <FiUsers size={14} /> View applicants
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ApplicantsOverviewPage;
