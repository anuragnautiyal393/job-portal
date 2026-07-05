import React from "react";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiBriefcase,
  FiBookmark,
  FiFileText,
  FiUsers,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext.jsx";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
  }`;

// Job seeker navigation: Dashboard, Profile, My Applications, Saved Jobs.
const jobSeekerLinks = [
  { to: "/dashboard", label: "Dashboard", icon: FiHome, end: true },
  { to: "/dashboard/profile", label: "Profile", icon: FiUser },
  { to: "/dashboard/applications", label: "My Applications", icon: FiFileText },
  { to: "/dashboard/saved-jobs", label: "Saved Jobs", icon: FiBookmark },
];

// Recruiter navigation: Dashboard, Profile, My Jobs, Applicants.
const recruiterLinks = [
  { to: "/dashboard", label: "Dashboard", icon: FiHome, end: true },
  { to: "/dashboard/profile", label: "Profile", icon: FiUser },
  { to: "/dashboard/my-jobs", label: "My Jobs", icon: FiBriefcase },
  { to: "/dashboard/applicants", label: "Applicants", icon: FiUsers },
];

const Sidebar = () => {
 
  //const { role } = useAuth();
   const { role, loading, user } = useAuth();

console.log({
  loading,
  role,
  user,
});
  // Normalize case since the role may come back as "jobSeeker", "jobseeker",
  // "recruiter", "Recruiter", etc. depending on backend/user data.
  const normalizedRole = typeof role === "string" ? role.toLowerCase() : "";
  const links = normalizedRole === "recruiter" ? recruiterLinks : jobSeekerLinks;

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark md:block">
      <nav className="flex flex-col gap-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
