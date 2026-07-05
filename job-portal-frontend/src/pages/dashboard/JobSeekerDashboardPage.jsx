import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { FiFileText, FiBookmark, FiUserCheck, FiClock, FiAlertCircle } from "react-icons/fi";
import applicationService from "../../services/applicationService.js";
import { getSavedJobs } from "../../api/savedJobService.js";
import { getUserProfile, getResume } from "../../api/userService.js";
import { calculateProfileCompletion } from "../../utils/ProfileCompletion.js";
import StatCard from "../../components/dashboard/StatCard.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Loader from "../../components/ui/Loader.jsx";

// Same defensive-envelope pattern used throughout the app.
const extractApplications = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.applications)) return payload.applications;
  if (Array.isArray(payload?.data?.applications)) return payload.data.applications;
  return [];
};

const extractSavedJobs = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.savedJobs)) return payload.savedJobs;
  if (Array.isArray(payload?.data?.savedJobs)) return payload.data.savedJobs;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  return [];
};

const extractProfile = (payload) => {
  if (!payload) return null;
  if (payload.email || payload.name) return payload;
  if (payload.data?.email || payload.data?.name) return payload.data;
  if (payload.user) return payload.user;
  if (payload.data?.user) return payload.data.user;
  return payload.data ?? null;
};

// The job title/company usually live on a populated `job` reference on the
// application document; handle a couple of likely shapes defensively.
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

const JobSeekerDashboardPage = () => {
  const [applications, setApplications] = useState([]);
  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [applicationsRes, savedJobsRes, profileRes, resumeRes] =
        await Promise.allSettled([
          applicationService.getMyApplications(),
          getSavedJobs(),
          getUserProfile(),
          getResume(),
        ]);

      if (applicationsRes.status === "fulfilled") {
        setApplications(extractApplications(applicationsRes.value.data));
      }

      if (savedJobsRes.status === "fulfilled") {
        setSavedJobsCount(extractSavedJobs(savedJobsRes.value.data).length);
      }

      if (profileRes.status === "fulfilled") {
        const profile = extractProfile(profileRes.value.data);
        const hasResume = resumeRes.status === "fulfilled" && Boolean(resumeRes.value?.data);
        const { percentage } = calculateProfileCompletion(profile, hasResume);
        setProfileCompletion(percentage);
      }

      // Only show a page-level error if literally everything failed.
      if (
        applicationsRes.status === "rejected" &&
        savedJobsRes.status === "rejected" &&
        profileRes.status === "rejected"
      ) {
        setError("Failed to load your dashboard. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const recentApplications = applications
    .slice()
    .sort(
      (a, b) =>
        new Date(b.appliedAt || b.createdAt || 0) -
        new Date(a.appliedAt || a.createdAt || 0)
    )
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="flex flex-col items-center gap-3 py-12 text-center">
        <FiAlertCircle className="text-red-500" size={28} />
        <p className="text-sm font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
        <Button variant="outline" size="sm" onClick={fetchDashboardData}>
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Here's an overview of your job search activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={FiFileText}
          label="Total Applications"
          value={applications.length}
          accent="primary"
        />
        <StatCard
          icon={FiBookmark}
          label="Saved Jobs"
          value={savedJobsCount}
          accent="amber"
        />
        <StatCard
          icon={FiUserCheck}
          label="Profile Completion"
          value={`${profileCompletion}%`}
          accent="green"
          footer={
            profileCompletion < 100 ? (
              <Link to="/dashboard/profile" className="text-primary-600 hover:underline">
                Complete your profile
              </Link>
            ) : (
              "All set!"
            )
          }
        />
        <StatCard
          icon={FiClock}
          label="Recent Applications"
          value={recentApplications.length}
          accent="blue"
        />
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            Recent Application Activity
          </h2>
          <Link
            to="/dashboard/applications"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            View all
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 py-12 text-center">
            <div className="rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              <FiFileText size={24} />
            </div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              No applications yet
            </h3>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Jobs you apply to will show up here.
            </p>
            <Link to="/jobs">
              <Button size="sm">Browse jobs</Button>
            </Link>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {recentApplications.map((application) => {
              const job = getApplicationJob(application);
              const applicationId = application._id || application.id;
              return (
                <Card
                  key={applicationId}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {job.title || "Job"}
                    </p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {job.company} • Applied {formatDate(application.appliedAt || application.createdAt)}
                    </p>
                  </div>
                  <Badge status={application.status}>
                    {application.status || "Pending"}
                  </Badge>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobSeekerDashboardPage;
