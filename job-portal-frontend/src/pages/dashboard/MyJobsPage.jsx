import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiAlertCircle, FiBriefcase } from "react-icons/fi";
import jobService from "../../services/jobService.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Loader from "../../components/ui/Loader.jsx";
import { JobSkeletonGrid } from "../../components/jobs/JobSkeleton.jsx";

// Normalizes whatever envelope shape the backend wraps the jobs array in.
const extractJobs = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  return [];
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Applicant count field name isn't documented — check the common shapes a
// backend might return without inventing anything not actually present.
const getApplicantCount = (job) =>
  job.applicantsCount ?? job.applicantCount ?? job.applicants?.length ?? null;

const MyJobsPage = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const jobId = deleteTarget._id || deleteTarget.id;
    setDeleting(true);
    try {
      await jobService.deleteJob(jobId);
      toast.success("Job deleted");
      setDeleteTarget(null);
      fetchJobs();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to delete this job. Please try again.";
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            My Jobs
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage the jobs you've posted.
          </p>
        </div>
        <Button onClick={() => navigate("/dashboard/jobs/new")}>
          <FiPlus size={16} /> Post a job
        </Button>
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
            Post your first job to start receiving applications.
          </p>
          <Button onClick={() => navigate("/dashboard/jobs/new")}>
            <FiPlus size={16} /> Post a job
          </Button>
        </Card>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => {
            const jobId = job._id || job.id;
            const applicantCount = getApplicantCount(job);

            return (
              <Card key={jobId} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                      {job.title}
                    </h3>
                    {job.status && <Badge status={job.status}>{job.status}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {job.company} • {job.location}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Posted {formatDate(job.createdAt)}
                    {applicantCount !== null && (
                      <> • {applicantCount} applicant{applicantCount === 1 ? "" : "s"}</>
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link to={`/dashboard/jobs/${jobId}/applicants`}>
                    <Button variant="outline" size="sm">
                      <FiUsers size={14} /> Applicants
                    </Button>
                  </Link>
                  <Link to={`/dashboard/jobs/${jobId}/edit`}>
                    <Button variant="secondary" size="sm">
                      <FiEdit2 size={14} /> Edit
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(job)}
                  >
                    <FiTrash2 size={14} /> Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => (deleting ? null : setDeleteTarget(null))}
        title="Delete this job?"
        confirmLabel="Delete"
        confirmVariant="danger"
        isConfirming={deleting}
        onConfirm={handleDeleteConfirm}
      >
        {deleting ? (
          <div className="flex items-center gap-2">
            <Loader size="sm" /> Deleting…
          </div>
        ) : (
          <p>
            Are you sure you want to delete{" "}
            <span className="font-medium text-slate-800 dark:text-slate-100">
              {deleteTarget?.title}
            </span>
            ? This action cannot be undone.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default MyJobsPage;
