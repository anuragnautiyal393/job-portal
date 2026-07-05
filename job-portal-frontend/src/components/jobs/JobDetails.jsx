import React from "react";
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiCalendar } from "react-icons/fi";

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
// object depending on how the backend stores it.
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

// `experience` may be a plain string ("2-4 years") or a { min, max } object.
const formatExperience = (experience) => {
  if (!experience) return null;
  if (typeof experience === "string" || typeof experience === "number") {
    return String(experience);
  }
  if (typeof experience === "object") {
    const { min, max } = experience;
    if (min && max) return `${min} - ${max} years`;
    if (min) return `${min}+ years`;
  }
  return null;
};

const formatDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// `requirements` and `skills` may each come back as an array or a single
// newline/comma-separated string, depending on how the backend stores them.
const toList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const JobDetails = ({ job }) => {
  if (!job) return null;

  const {
    title,
    company,
    location,
    employmentType,
    description,
    requirements,
    skills,
    salary,
    experience,
    applicationDeadline,
    status,
  } = job;

  const salaryLabel = formatSalary(salary);
  const experienceLabel = formatExperience(experience);
  const deadlineLabel = formatDate(applicationDeadline);
  const requirementList = toList(requirements);
  const skillList = toList(skills);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {title}
          </h1>
          {company && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {company}
            </p>
          )}
        </div>
        {status && (
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium capitalize ${getStatusStyle(
              status
            )}`}
          >
            {status}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-slate-100 py-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
        {location && (
          <span className="flex items-center gap-1.5">
            <FiMapPin size={16} className="text-slate-400" /> {location}
          </span>
        )}
        {employmentType && (
          <span className="flex items-center gap-1.5 capitalize">
            <FiBriefcase size={16} className="text-slate-400" /> {employmentType}
          </span>
        )}
        {experienceLabel && (
          <span className="flex items-center gap-1.5">
            <FiClock size={16} className="text-slate-400" /> {experienceLabel}
          </span>
        )}
        {salaryLabel && (
          <span className="flex items-center gap-1.5">
            <FiDollarSign size={16} className="text-slate-400" /> {salaryLabel}
          </span>
        )}
        {deadlineLabel && (
          <span className="flex items-center gap-1.5">
            <FiCalendar size={16} className="text-slate-400" /> Apply by {deadlineLabel}
          </span>
        )}
      </div>

      {description && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Description
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </section>
      )}

      {requirementList.length > 0 && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Requirements
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            {requirementList.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
        </section>
      )}

      {skillList.length > 0 && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Skills
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {skillList.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default JobDetails;
