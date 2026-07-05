import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleBasedRoute from "./routes/RoleBasedRoute.jsx";
import { ToastProvider } from "./utils/toast.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import JobsPage from "./pages/jobs/JobsPage.jsx";
import JobDetailsPage from "./pages/jobs/JobDetailsPage.jsx";
import MyJobsPage from "./pages/dashboard/MyJobsPage.jsx";
import JobFormPage from "./pages/dashboard/JobFormPage.jsx";
import ApplicantsOverviewPage from "./pages/dashboard/ApplicantsOverviewPage.jsx";
import JobApplicantsPage from "./pages/dashboard/JobApplicantsPage.jsx";
import DashboardHome from "./pages/dashboard/DashboardHome.jsx";
import ProfilePage from "./pages/dashboard/ProfilePage.jsx";
import MyApplicationsPage from "./pages/dashboard/MyApplicationsPage.jsx";
import SavedJobsPage from "./pages/dashboard/SavedJobsPage.jsx";
import HomePage from "./pages/HomePage.jsx";

/**
 * Login, Register, and Forgot Password are real pages, wired to the backend
 * (Forgot Password is frontend-only since no reset endpoint exists yet).
 * Everything else (Home, JobList, JobDetails, Dashboard Overview, Profile,
 * MyJobs, Applicants, Applications, SavedJobs, Unauthorized) is still a
 * placeholder — swap each <Placeholder /> for the real page as it's built.
 */
const Placeholder = ({ label }) => (
  <div className="flex min-h-[50vh] items-center justify-center p-8 text-center">
    <div>
      <p className="text-sm font-medium uppercase tracking-wide text-primary-600">
        Coming soon
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-800 dark:text-slate-100">
        {label}
      </h1>
    </div>
  </div>
);

function App() {
  return (
    <>
      <ToastProvider />
      <Routes>
        {/* Public routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/unauthorized"
            element={<Placeholder label="Unauthorized" />}
          />
        </Route>

        {/* Authenticated routes (any logged-in role) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/dashboard/profile" element={<ProfilePage />} />
           

            {/* Jobseeker-only routes */}
            <Route element={<RoleBasedRoute allowedRoles={["jobSeeker"]} />}>
                <Route path="/dashboard/applications" element={<MyApplicationsPage />} />
                <Route path="/dashboard/saved-jobs" element={<SavedJobsPage />} />
            </Route>

            {/* Recruiter-only routes */}
            <Route element={<RoleBasedRoute allowedRoles={["recruiter"]} />}>
              <Route path="/dashboard/my-jobs" element={<MyJobsPage />} />
              <Route path="/dashboard/jobs/new" element={<JobFormPage />} />
              <Route path="/dashboard/jobs/:id/edit" element={<JobFormPage />} />
              <Route path="/dashboard/applicants" element={<ApplicantsOverviewPage />} />
              <Route
                path="/dashboard/jobs/:jobId/applicants"
                element={<JobApplicantsPage />}
              />
            </Route>
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;

