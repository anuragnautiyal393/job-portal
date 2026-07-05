import React, { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertCircle, FiArrowLeft, FiUsers, FiFileText } from "react-icons/fi";
import applicationService from "../../services/applicationService.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Loader from "../../components/ui/Loader.jsx";

const STATUS_OPTIONS = ["pending", "reviewed", "shortlisted", "rejected", "hired"];

// Normalizes whatever envelope shape the backend wraps the applicants list in.
const extractApplicants = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.applicants)) return payload.applicants;
  if (Array.isArray(payload?.applications)) return payload.applications;
  if (Array.isArray(payload?.data?.applicants)) return payload.data.applicants;
  return [];
};

// The applicant's name/email typically live on a populated `applicant` or
// `user` reference on the application document. Handle either shape
// defensively rather than assuming one specific backend structure.
const getApplicantPerson = (application) =>
  application.applicant || application.user || application.jobSeeker || {};

const getResumeUrl = (application) => {
  const person = getApplicantPerson(application);

  return (
    (typeof application.resume === "string"
      ? application.resume
      : application.resume?.url) ||
    application.resumeUrl ||
    (typeof person.resume === "string"
      ? person.resume
      : person.resume?.url) ||
    person.resumeUrl ||
    null
  );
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

const JobApplicantsPage = () => {
  const { jobId } = useParams();
  
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchApplicants = useCallback(async () => {
  
    setLoading(true);
    setError("");
    try {
     
      const response = await applicationService.getJobApplicants(jobId);
      
      setApplicants(extractApplicants(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load applicants. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const handleStatusChange = async (applicationId, nextStatus, previousStatus) => {
    setUpdatingId(applicationId);
    // Optimistic update.
    setApplicants((prev) =>
      prev.map((application) =>
        (application._id || application.id) === applicationId
          ? { ...application, status: nextStatus }
          : application
      )
    );

    try {
      await applicationService.updateApplicationStatus(applicationId, {
        status: nextStatus,
      });
      toast.success("Applicant status updated");
    } catch (err) {
      // Revert on failure.
      setApplicants((prev) =>
        prev.map((application) =>
          (application._id || application.id) === applicationId
            ? { ...application, status: previousStatus }
            : application
        )
      );
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to update status. Please try again.";
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <Link
        to="/dashboard/applicants"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary-600 dark:text-slate-400"
      >
        <FiArrowLeft size={16} /> Back to Applicants
      </Link>

      <h1 className="mb-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
        Applicants
      </h1>

      {loading && (
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      )}

      {!loading && error && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <FiAlertCircle className="text-red-500" size={28} />
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={fetchApplicants}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !error && applicants.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <FiUsers size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            No applicants yet
          </h3>
          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
            When jobseekers apply to this job, they'll show up here.
          </p>
        </Card>
      )}

      {!loading && !error && applicants.length > 0 && (
        <Card padded={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Applied</th>
                  <th className="px-4 py-3 font-medium">Resume</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applicants.map((application) => {
                  const applicationId = application._id || application.id;
                  const person = getApplicantPerson(application);
                  const resumeUrl = getResumeUrl(application);
                  const appliedDate =
                    application.appliedAt ||
                    application.createdAt ||
                    application.appliedOn;

                  return (
                    <tr key={applicationId}>
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">
                        {person.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {person.email || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {formatDate(appliedDate)}
                      </td>
                      <td className="px-4 py-3">
                        {resumeUrl ? (
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-primary-600 hover:text-primary-700"
                          >
                            <FiFileText size={14} /> View
                          </a>
                        ) : (
                          <span className="text-slate-400">Not provided</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge status={application.status}>
                            {application.status || "Pending"}
                          </Badge>
                          <select
                            value={application.status || "Pending"}
                            disabled={updatingId === applicationId}
                            onChange={(event) =>
                              handleStatusChange(
                                applicationId,
                                event.target.value,
                                application.status
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default JobApplicantsPage;
