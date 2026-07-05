import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

// Used for authenticated dashboard pages (jobseeker or recruiter).
const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-surface-dark">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
