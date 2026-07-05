import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiArrowLeft } from "react-icons/fi";
import jobService from "../../services/jobService.js";
import JobForm from "../../components/jobs/JobForm.jsx";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Loader from "../../components/ui/Loader.jsx";

const extractJob = (payload) => {
  if (!payload) return null;
  if (payload.title) return payload;
  if (payload.data?.title) return payload.data;
  if (payload.job?.title) return payload.job;
  return payload.data ?? payload.job ?? null;
};

// Handles both routes: /dashboard/jobs/new (no :id) and
// /dashboard/jobs/:id/edit (:id present).
const JobFormPage = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchJob = useCallback(async () => {
    if (!isEditMode) return;
    setLoading(true);
    setLoadError("");
    try {
      const response = await jobService.getJobById(id);
      const extracted = extractJob(response.data);
      if (!extracted) {
        setLoadError("Job not found.");
      }
      setJob(extracted);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load this job. Please try again.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (isEditMode) {
        await jobService.updateJob(id, payload);
        toast.success("Job updated successfully");
      } else {
        await jobService.createJob(payload);
        toast.success("Job posted successfully");
      }
      navigate("/dashboard/my-jobs");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to save this job. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/dashboard/my-jobs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary-600 dark:text-slate-400"
      >
        <FiArrowLeft size={16} /> Back to My Jobs
      </Link>

      <h1 className="mb-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
        {isEditMode ? "Edit job" : "Post a new job"}
      </h1>

      {loading && (
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      )}

      {!loading && loadError && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {loadError}
          </p>
          <Button variant="outline" size="sm" onClick={fetchJob}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !loadError && (
        <Card>
          <JobForm job={job} onSubmit={handleSubmit} submitting={submitting} />
        </Card>
      )}
    </div>
  );
};

export default JobFormPage;
