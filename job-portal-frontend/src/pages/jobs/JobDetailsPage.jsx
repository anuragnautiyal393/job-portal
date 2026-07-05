import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { FiAlertCircle, FiArrowLeft, FiCheck } from "react-icons/fi";
import toast from "react-hot-toast";
import jobService from "../../services/jobService.js";
import applicationService from "../../services/applicationService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import JobDetails from "../../components/jobs/JobDetails.jsx";
import CompanyCard from "../../components/jobs/CompanyCard.jsx";
import Loader from "../../components/ui/Loader.jsx";
import Button from "../../components/ui/Button.jsx";
import { FiBookmark } from "react-icons/fi";
import * as savedJobService from "../../api/savedJobService.js";

// Normalizes whatever envelope shape the backend wraps a single job in:
//   { ...job }
//   { data: { ...job } }
//   { job: { ...job } }
const extractJob = (payload) => {
  if (!payload) return null;

  // Already a job object
  if (payload.title) return payload;

  // Backend shape:
  // { success, data: { job: {...} } }
  if (payload.data?.job) return payload.data.job;

  // Other possible shapes
  if (payload.job) return payload.job;
  if (payload.data) return payload.data;

  return payload;
};

// Normalizes whatever error shape the backend sends for the apply
// endpoint into a single user-facing message, and flags the specific
// "already applied" case so we can put the button into its final
// "Applied" state instead of just showing an error.
const parseApplyError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const rawMessage = data?.message || data?.error || "";
  const lower = rawMessage.toLowerCase();

  if (status === 401) {
    return {
      message: "Your session has expired. Please log in again.",
      alreadyApplied: false,
    };
  }

  if (lower.includes("already applied")) {
    return {
      message: rawMessage || "You have already applied to this job.",
      alreadyApplied: true,
    };
  }

  if (lower.includes("already applied")) {
    return {
      message: rawMessage || "You have already applied to this job.",
      alreadyApplied: true,
      resumeMissing: false,
    };
  }
  if (lower.includes("resume")) {
    return {
      message:
        rawMessage || "Please upload your resume before applying to this job.",
      alreadyApplied: false,
    };
  }

  return {
    message:
      rawMessage || "Failed to submit your application. Please try again.",
    alreadyApplied: false,
    resumeMissing: false,
  };
};

const isJobSeekerRole = (role) =>
  typeof role === "string" && role.toLowerCase() === "jobseeker";

const isJobOpen = (job) =>
  typeof job?.status === "string" && job.status.toLowerCase() === "open";

const JobDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resumeMissing, setResumeMissing] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await jobService.getJobById(id);
      console.log("response.data =", response.data);
      const extracted = extractJob(response.data);
      console.log("extracted =", extracted);
      if (!extracted) {
        setError("Job not found.");
      }
      setJob(extracted);
    } catch (err) {
      const message =
        err?.response?.status === 404
          ? "This job posting could not be found."
          : err?.response?.data?.message ||
            err?.response?.data?.error ||
            "Failed to load this job. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  // Reset apply state whenever a different job is loaded.
  useEffect(() => {
    setApplied(false);
    setResumeMissing(false);
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    setResumeMissing(false);
    try {
      await applicationService.applyToJob(id);
      setApplied(true);
      toast.success("Application submitted successfully!");
    } catch (err) {
      const {
        message,
        alreadyApplied,
        resumeMissing: missingResume,
      } = parseApplyError(err);
      if (alreadyApplied) {
        setApplied(true);
      }
      if (missingResume) {
        setResumeMissing(true);
      } else {
        toast.error(message);
      }
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = async () => {
    if (saving) return;

    setSaving(true);

    try {
      if (saved) {
        await savedJobService.unsaveJob(id);
        setSaved(false);
        toast.success("Removed from saved jobs");
      } else {
        await savedJobService.saveJob(id);
        setSaved(true);
        toast.success("Job saved successfully");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update saved jobs.",
      );
    } finally {
      setSaving(false);
    }
  };

  const canApply =
    isAuthenticated && isJobSeekerRole(role) && job && isJobOpen(job);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary-600 dark:text-slate-400"
      >
        <FiArrowLeft size={16} /> Back to jobs
      </Link>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader />
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-16 text-center dark:border-red-900/40 dark:bg-red-900/10">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={fetchJob}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && job && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <JobDetails job={job} />
          </div>
          <div className="space-y-6 lg:col-span-1">
            {canApply && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <Button
                  fullWidth
                  onClick={handleApply}
                  isLoading={applying}
                  disabled={applied || applying}
                  variant={applied ? "secondary" : "primary"}
                >
                  {applied ? (
                    <>
                      <FiCheck size={16} /> Applied
                    </>
                  ) : (
                    "Apply Now"
                  )}
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  className="mt-3"
                  onClick={handleSaveJob}
                  isLoading={saving}
                >
                  <FiBookmark size={16} />
                  {saved ? "Saved" : "Save Job"}
                </Button>

                {resumeMissing && (
                  <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                    <p className="flex items-start gap-2">
                      <FiFileText className="mt-0.5 shrink-0" size={16} />
                      <span>
                        You need to upload a resume before applying to jobs.
                      </span>
                    </p>
                    <Link to="/dashboard/profile">
                      <Button variant="outline" size="sm" className="mt-3">
                        Go to Profile
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
            <CompanyCard job={job} />
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailsPage;
