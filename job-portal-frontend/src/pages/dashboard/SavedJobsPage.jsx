import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiBookmark, FiTrash2, FiMapPin, FiBriefcase } from "react-icons/fi";
import { getSavedJobs, unsaveJob } from "../../api/savedJobService.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { JobSkeletonGrid } from "../../components/jobs/JobSkeleton.jsx";

// Same defensive-envelope pattern used throughout the app.
const extractSavedJobs = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.savedJobs)) return payload.savedJobs;
  if (Array.isArray(payload?.data?.savedJobs)) return payload.data.savedJobs;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  return [];
};

// A saved-jobs entry might be the job itself, or a wrapper record with a
// populated `job` reference — unwrap defensively either way.
const getJob = (entry) => entry.job || entry.jobId || entry;

const SavedJobsPage = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const fetchSavedJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getSavedJobs();
      setSavedJobs(extractSavedJobs(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load your saved jobs. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const handleRemove = async (entry) => {
    const job = getJob(entry);
    const jobId = job._id || job.id;
    setRemovingId(jobId);
    try {
      await unsaveJob(jobId);
      setSavedJobs((prev) =>
        prev.filter((item) => (getJob(item)._id || getJob(item).id) !== jobId)
      );
      toast.success("Removed from saved jobs");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to remove this job. Please try again.";
      toast.error(message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Saved Jobs
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Jobs you've bookmarked to review later.
        </p>
      </div>

      {loading && <JobSkeletonGrid count={4} />}

      {!loading && error && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={fetchSavedJobs}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !error && savedJobs.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <FiBookmark size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            No saved jobs yet
          </h3>
          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Save jobs while browsing to keep track of ones you're interested in.
          </p>
          <Link to="/jobs">
            <Button size="sm">Browse jobs</Button>
          </Link>
        </Card>
      )}

      {!loading && !error && savedJobs.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedJobs.map((entry) => {
            const job = getJob(entry);
            const jobId = job._id || job.id;

            return (
              <Card key={jobId} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/jobs/${jobId}`}
                    className="min-w-0 truncate font-semibold text-slate-800 hover:text-primary-600 dark:text-slate-100"
                  >
                    {job.title}
                  </Link>
                  {job.status && <Badge status={job.status}>{job.status}</Badge>}
                </div>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {job.company}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {job.location && (
                    <span className="flex items-center gap-1">
                      <FiMapPin size={12} /> {job.location}
                    </span>
                  )}
                  {job.employmentType && (
                    <span className="flex items-center gap-1 capitalize">
                      <FiBriefcase size={12} /> {job.employmentType}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex gap-2">
                  <Link to={`/jobs/${jobId}`} className="flex-1">
                    <Button variant="outline" size="sm" fullWidth>
                      View details
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    isLoading={removingId === jobId}
                    onClick={() => handleRemove(entry)}
                  >
                    <FiTrash2 size={14} />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedJobsPage;
