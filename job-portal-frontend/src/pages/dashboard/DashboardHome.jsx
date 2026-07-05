import React from "react";
import { Link } from "react-router-dom";
import { FiBriefcase, FiUsers } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext.jsx";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import JobSeekerDashboardPage from "./JobSeekerDashboardPage.jsx";

// The "/dashboard" route is shared by both roles. This picks the right
// view instead of introducing a second, duplicate route.
const RecruiterDashboardLanding = () => (
  <div>
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Manage your job postings and applicants.
      </p>
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">My Jobs</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View and manage your job postings.
          </p>
        </div>
        <Link to="/dashboard/my-jobs">
          <Button variant="outline" size="sm">
            <FiBriefcase size={14} /> Open
          </Button>
        </Link>
      </Card>
      <Card className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">Applicants</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review candidates who applied.
          </p>
        </div>
        <Link to="/dashboard/applicants">
          <Button variant="outline" size="sm">
            <FiUsers size={14} /> Open
          </Button>
        </Link>
      </Card>
    </div>
  </div>
);

const DashboardHome = () => {
  const { role } = useAuth();
  const normalizedRole = typeof role === "string" ? role.toLowerCase() : "";

  if (normalizedRole === "recruiter") {
    return <RecruiterDashboardLanding />;
  }

  return <JobSeekerDashboardPage />;
};

export default DashboardHome;
