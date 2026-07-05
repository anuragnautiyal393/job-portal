import React from "react";
import { FiX } from "react-icons/fi";
import Input from "../ui/Input.jsx";

// Purely presentational/controlled — JobsPage owns the actual filter state
// and does the filtering client-side. `employmentTypes` is the list of
// distinct values found in the currently loaded jobs (no hardcoded enum,
// since the backend's allowed values aren't documented here).
const JobFilters = ({
  search,
  onSearchChange,
  location,
  onLocationChange,
  employmentType,
  onEmploymentTypeChange,
  employmentTypes = [],
  onClear,
}) => {
  const hasActiveFilters = Boolean(search) || Boolean(employmentType);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-end">
      <div className="flex-1">
        <Input
          label="Search"
          type="text"
          placeholder="Search by job title or company"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="sm:w-48">
        <Input
          label="Location"
          type="text"
          placeholder="City, state, or remote"
          value={location}
          onChange={(event) => onLocationChange(event.target.value)}
        />
      </div>

      <div className="sm:w-56">
        <label
          htmlFor="employmentType"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Employment type
        </label>
        <select
          id="employmentType"
          value={employmentType}
          onChange={(event) => onEmploymentTypeChange(event.target.value)}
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

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 whitespace-nowrap px-2 py-2 text-sm font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
        >
          <FiX size={16} /> Clear
        </button>
      )}
    </div>
  );
};

export default JobFilters;
