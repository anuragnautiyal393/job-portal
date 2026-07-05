import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiAlertCircle,
  FiCheckCircle,
  FiFileText,
  FiZap,
  FiShield,
} from "react-icons/fi";
import jobService from "../services/jobService.js";
import { useAuth } from "../context/AuthContext.jsx";
import JobCard from "../components/jobs/JobCard.jsx";
import EmptyJobs from "../components/jobs/EmptyJobs.jsx";
import { JobSkeletonGrid } from "../components/jobs/JobSkeleton.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";

// Same defensive-envelope pattern used throughout the app.
const extractJobs = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  return [];
};

const FEATURED_COUNT = 6;

const WHY_CHOOSE_US = [
  {
    icon: FiShield,
    title: "Verified Employers",
    description:
      "Every recruiter on the platform is a registered, authenticated account.",
  },
  {
    icon: FiCheckCircle,
    title: "Easy Applications",
    description:
      "Apply to jobs in a single click once your profile and resume are ready.",
  },
  {
    icon: FiFileText,
    title: "Resume Upload",
    description:
      "Keep one resume on file and reuse it for every application you submit.",
  },
  {
    icon: FiZap,
    title: "Fast Hiring",
    description:
      "Track your application status in real time, from submitted to hired.",
  },
];

const HomePage = () => {
  console.log("REAL HOMEPAGE LOADED");
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const normalizedRole = typeof role === "string" ? role.toLowerCase() : "";
  // "Post a Job" only makes sense for a recruiter, or a visitor who isn't
  // signed in yet (they'd register as a recruiter first).
  const canShowPostJob = !isAuthenticated || normalizedRole === "recruiter";

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Reuses the same GET /jobs call the Jobs listing page uses — no new
      // endpoint, just read once here for the featured section + stats.
      const response = await jobService.getJobs();
      setJobs(extractJobs(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load jobs. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const employmentTypes = useMemo(() => {
    const values = jobs.map((job) => job.employmentType).filter(Boolean);
    return Array.from(new Set(values));
  }, [jobs]);

  const openJobs = useMemo(
    () =>
      jobs.filter((job) => String(job.status || "").toLowerCase() === "open"),
    [jobs],
  );

  const featuredJobs = useMemo(() => {
    return openJobs
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, FEATURED_COUNT);
  }, [openJobs]);

  // Companies count is derived from the jobs already loaded — no new
  // endpoint. Recruiter/job-seeker totals aren't available from any
  // documented endpoint, so those metrics are omitted rather than invented.
  const companyCount = useMemo(() => {
    const names = jobs.map((job) => job.company).filter(Boolean);
    return new Set(names).size;
  }, [jobs]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location.trim()) params.set("location", location.trim());
    if (employmentType) params.set("employmentType", employmentType);
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-primary-50 to-white dark:border-slate-800 dark:from-slate-900 dark:to-surface-dark">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-4xl lg:text-5xl">
            Find the job that moves your career forward
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Browse open roles from verified employers, apply in a click, and
            track every application in one place.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/jobs">
              <Button size="lg">Browse Jobs</Button>
            </Link>
            {canShowPostJob && (
              <Link to={isAuthenticated ? "/dashboard/jobs/new" : "/register"}>
                <Button variant="outline" size="lg">
                  Post a Job
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Input
              label="Job title or keyword"
              placeholder="e.g. Frontend Engineer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <Input
              label="Location"
              placeholder="City or remote"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>
          <div className="sm:w-56">
            <label
              htmlFor="home-employment-type"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Employment type
            </label>
            <select
              id="home-employment-type"
              value={employmentType}
              onChange={(event) => setEmploymentType(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">All types</option>
              {employmentTypes.map((type) => (
                <option key={type} value={type} className="capitalize">
                  {type}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit">
            <FiSearch size={16} /> Search
          </Button>
        </form>
      </section>

      {/* Statistics — derived from existing GET /jobs data only */}
      {!loading && !error && jobs.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
            <Card className="text-center">
              <p className="text-2xl font-bold text-primary-600">
                {jobs.length}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Total Jobs
              </p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-primary-600">
                {companyCount}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Companies Hiring
              </p>
            </Card>
          </div>
        </section>
      )}

      {/* Featured / Latest jobs */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Latest Jobs
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Fresh, open roles from companies hiring right now.
            </p>
          </div>
          <Link
            to="/jobs"
            className="hidden text-sm font-medium text-primary-600 hover:text-primary-700 sm:inline"
          >
            View all jobs
          </Link>
        </div>

        {loading && <JobSkeletonGrid count={6} />}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900/40 dark:bg-red-900/10">
            <FiAlertCircle className="text-red-500" size={28} />
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              {error}
            </p>
            <Button variant="outline" size="sm" onClick={fetchJobs}>
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && featuredJobs.length === 0 && (
          <EmptyJobs
            title="No open jobs right now"
            message="Check back soon for new opportunities."
          />
        )}

        {!loading && !error && featuredJobs.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard key={job._id || job.id} job={job} />
            ))}
          </div>
        )}

        <div className="mt-6 text-center sm:hidden">
          <Link
            to="/jobs"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            View all jobs
          </Link>
        </div>
      </section>

      {/* Why choose us */}
      <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-800 dark:text-slate-100">
            Why choose us
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  {title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      {!isAuthenticated && (
        <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Ready to get started?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Whether you're hiring or job hunting, create a free account to get
            going.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/jobs">
              <Button variant="outline">
                <FiMapPin size={16} /> Find your dream job
              </Button>
            </Link>
            <Link to="/register">
              <Button>
                <FiBriefcase size={16} /> Register as a job seeker
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary">Register as a recruiter</Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
