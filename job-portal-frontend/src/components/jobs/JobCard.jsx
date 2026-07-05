import React from "react";
import { Link } from "react-router-dom";
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock } from "react-icons/fi";

const STATUS_STYLES = {
  open: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  active: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  closed: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const getStatusStyle = (status) =>
  STATUS_STYLES[String(status).toLowerCase()] ||
  "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

// `salary` may be a plain number, a string, or a { min, max, currency }
// object depending on how the backend stores it. Render whichever shape
// shows up without assuming a field that isn't documented.
const formatSalary = (salary) => {
  if (salary === undefined || salary === null || salary === "") return null;
  if (typeof salary === "number") return `$${salary.toLocaleString()}`;
  if (typeof salary === "string") return salary;
  if (typeof salary === "object") {
    const { min, max, currency = "$" } = salary;
    if (min && max) return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    if (min) return `${currency}${min.toLocaleString()}+`;
  }
  return null;
};

const JobCard = ({ job }) => {
  const {
    _id,
    id,
    title,
    company,
    location,
    employmentType,
    salary,
    experience,
    skills,
    status,
  } = job;

  const jobId = _id || id;
  const salaryLabel = formatSalary(salary);
  const skillList = Array.isArray(skills) ? skills.slice(0, 4) : [];

  return (
    <Link
      to={`/jobs/${jobId}`}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-800 group-hover:text-primary-600 dark:text-slate-100">
            {title}
          </h3>
          <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
            {company}
          </p>
        </div>
        {status && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(
              status
            )}`}
          >
            {status}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
        {location && (
          <span className="flex items-center gap-1">
            <FiMapPin size={14} /> {location}
          </span>
        )}
        {employmentType && (
          <span className="flex items-center gap-1 capitalize">
            <FiBriefcase size={14} /> {employmentType}
          </span>
        )}
        {experience && (
          <span className="flex items-center gap-1">
            <FiClock size={14} />
            {typeof experience === "object"
              ? `${experience.min ?? ""}${experience.max ? `-${experience.max}` : "+"} yrs`
              : experience}
          </span>
        )}
        {salaryLabel && (
          <span className="flex items-center gap-1">
            <FiDollarSign size={14} /> {salaryLabel}
          </span>
        )}
      </div>

      {skillList.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {skillList.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
};

export default JobCard;
