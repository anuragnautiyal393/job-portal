import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiFileText, FiX } from "react-icons/fi";
import applicationService from "../../services/applicationService.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { JobSkeletonGrid } from "../../components/jobs/JobSkeleton.jsx";

// Same defensive-envelope pattern used throughout the app.
const extractApplications = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.applications)) return payload.applications;
  if (Array.isArray(payload?.data?.applications)) return payload.data.applications;
  return [];
};

// The job title/company usually live on a populated `job` reference on the
// application document.
const getApplicationJob = (application) => application.job || application.jobId || {};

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

// Cancelling only makes sense while the application hasn't been decided yet.
const isCancellable = (status) => {
  const value = String(status || "").toLowerCase();
  return value === "pending" || value === "reviewed" || !status;
};

const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await applicationService.getMyApplications();
      setApplications(extractApplications(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load your applications. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    const applicationId = cancelTarget._id || cancelTarget.id;
    setCancelling(true);
    try {
      await applicationService.cancelApplication(applicationId);
      toast.success("Application cancelled");
      setCancelTarget(null);
      setApplications((prev) =>
        prev.filter((application) => (application._id || application.id) !== applicationId)
      );
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to cancel this application. Please try again.";
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          My Applications
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track the status of jobs you've applied to.
        </p>
      </div>

      {loading && <JobSkeletonGrid count={4} />}

      {!loading && error && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={fetchApplications}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !error && applications.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <FiFileText size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            No applications yet
          </h3>
          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Jobs you apply to will show up here so you can track their status.
          </p>
          <Link to="/jobs">
            <Button size="sm">Browse jobs</Button>
          </Link>
        </Card>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="flex flex-col gap-4">
          {applications.map((application) => {
            const applicationId = application._id || application.id;
            const job = getApplicationJob(application);
            const jobId = job._id || job.id;
            const cancellable = isCancellable(application.status);

            return (
              <Card
                key={applicationId}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    to={jobId ? `/jobs/${jobId}` : "#"}
                    className="truncate text-base font-semibold text-slate-800 hover:text-primary-600 dark:text-slate-100"
                  >
                    {job.title || "Job"}
                  </Link>
                  <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                    {job.company}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Applied {formatDate(application.appliedAt || application.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <Badge status={application.status}>
                    {application.status || "Pending"}
                  </Badge>
                  {cancellable && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCancelTarget(application)}
                    >
                      <FiX size={14} /> Cancel
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => (cancelling ? null : setCancelTarget(null))}
        title="Cancel this application?"
        confirmLabel="Cancel application"
        confirmVariant="danger"
        isConfirming={cancelling}
        onConfirm={handleCancelConfirm}
      >
        <p>
          Are you sure you want to cancel your application for{" "}
          <span className="font-medium text-slate-800 dark:text-slate-100">
            {getApplicationJob(cancelTarget || {}).title}
          </span>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default MyApplicationsPage;
