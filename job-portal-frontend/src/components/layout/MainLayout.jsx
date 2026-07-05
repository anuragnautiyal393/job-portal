import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

// Used for public-facing pages: home, job listing, job details, auth pages.
const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-surface-dark">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
