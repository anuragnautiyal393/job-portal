import React from "react";
import { Link } from "react-router-dom";
import { FiFacebook, FiTwitter, FiLinkedin, FiGithub } from "react-icons/fi";

const SOCIAL_LINKS = [
  { icon: FiFacebook, label: "Facebook" },
  { icon: FiTwitter, label: "Twitter" },
  { icon: FiLinkedin, label: "LinkedIn" },
  { icon: FiGithub, label: "GitHub" },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
       <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-surface-dark">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
              <div>
                <Link to="/" className="text-lg font-bold text-primary-600">
                  JobPortal
                </Link>
                <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                  Connecting job seekers with verified employers, one application
                  at a time.
                </p>
              </div>
    
              <div className="flex flex-col gap-2 text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Quick links
                </span>
                <Link to="/jobs" className="text-slate-500 hover:text-primary-600 dark:text-slate-400">
                  Browse Jobs
                </Link>
                <Link to="/login" className="text-slate-500 hover:text-primary-600 dark:text-slate-400">
                  Log in
                </Link>
                <Link to="/register" className="text-slate-500 hover:text-primary-600 dark:text-slate-400">
                  Sign up
                </Link>
              </div>
    
              <div className="flex flex-col gap-2 text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Follow us
                </span>
                <div className="flex gap-3">
                  {SOCIAL_LINKS.map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={label}
                      title={label}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-slate-800"
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
    
            <div className="mt-8 border-t border-slate-100 pt-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
              &copy; {year} JobPortal. All rights reserved.
            </div>
          </div>
        </footer>
      );
    };
    
    export default Footer;