import React from "react";
import { FiMapPin, FiBriefcase, FiUser } from "react-icons/fi";

// Displays company + posting context using only fields the backend actually
// returns: company, location, employmentType, and (if the backend populates
// it) recruiter. No companyLogo/city/category fields are invented.
const CompanyCard = ({ job }) => {
  if (!job) return null;

  const { company, location, employmentType, recruiter } = job;

  // `recruiter` may come back as a raw ObjectId string or, if the backend
  // populates it, an object with user fields. Render defensively either way.
  const recruiterName =
    recruiter && typeof recruiter === "object"
      ? recruiter.name || recruiter.email
      : null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
        {company || "Company"}
      </h2>

      <dl className="mt-4 space-y-3 text-sm">
        {location && (
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FiMapPin className="shrink-0 text-slate-400" size={16} />
            <span>{location}</span>
          </div>
        )}

        {employmentType && (
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FiBriefcase className="shrink-0 text-slate-400" size={16} />
            <span className="capitalize">{employmentType}</span>
          </div>
        )}

        {recruiterName && (
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FiUser className="shrink-0 text-slate-400" size={16} />
            <span>Posted by {recruiterName}</span>
          </div>
        )}
      </dl>
    </div>
  );
};

export default CompanyCard;
