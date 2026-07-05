import React from "react";
import { useForm } from "react-hook-form";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import {
  jobtitleRules,
  jobCompanyRules,
  jobLocationRules,
  jobEmploymentTypeRules,
  jobDescriptionRules,
  jobSalaryRules,
  jobStatusRules,
} from "../../utils/validators.js";

// requirements/skills are stored as arrays on the job document but are
// easiest to edit as one-per-line / comma-separated text — convert both
// ways at the form boundary.
const arrayToLines = (value) =>
  Array.isArray(value) ? value.join("\n") : value || "";

const linesToArray = (value) =>
  (value || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

const arrayToCsv = (value) =>
  Array.isArray(value) ? value.join(", ") : value || "";

const csvToArray = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// Dates from the backend arrive as ISO strings; <input type="date"> needs
// a plain yyyy-mm-dd value.
const toDateInputValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

// job: existing job object when editing, or null/undefined when creating.
const JobForm = ({ job, onSubmit, submitting = false, submitLabel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: job?.title || "",
      company: job?.company || "",
      location: job?.location || "",
      employmentType: job?.employmentType || "",
      description: job?.description || "",
      requirements: arrayToLines(job?.requirements),
      skills: arrayToCsv(job?.skills),
      salary: job?.salary ?? "",
      experience: job?.experience || "",
      applicationDeadline: toDateInputValue(job?.applicationDeadline),
      status: job?.status || "open",
    },
  });

  const submit = (values) => {
    // Payload uses exactly the backend-supported fields — no invented ones.
    const payload = {
      title: values.title,
      company: values.company,
      location: values.location,
      employmentType: values.employmentType,
      description: values.description,
      requirements: linesToArray(values.requirements),
      skills: csvToArray(values.skills),
      experience: values.experience || undefined,
      applicationDeadline: values.applicationDeadline || undefined,
      status: values.status,
    };

    // Only include salary if the recruiter entered one.
    if (values.salary !== "" && values.salary !== null && values.salary !== undefined) {
      payload.salary = Number(values.salary);
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Job title"
          placeholder="e.g. Frontend Engineer"
          error={errors.title?.message}
          {...register("title", jobtitleRules)}
        />
        <Input
          label="Company"
          placeholder="e.g. Acme Inc."
          error={errors.company?.message}
          {...register("company", jobCompanyRules)}
        />
        <Input
          label="Location"
          placeholder="e.g. Remote, or New York, NY"
          error={errors.location?.message}
          {...register("location", jobLocationRules)}
        />
        <div className="flex flex-col gap-1.5">
  <label
    htmlFor="employmentType"
    className="text-sm font-medium text-slate-700 dark:text-slate-200"
  >
    Employment Type
  </label>

  <select
    id="employmentType"
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
      dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    {...register("employmentType", jobEmploymentTypeRules)}
  >
    <option value="">Select Employment Type</option>
    <option value="full-time">Full-time</option>
    <option value="part-time">Part-time</option>
    <option value="contract">Contract</option>
    <option value="internship">Internship</option>
    <option value="remote">Remote</option>
  </select>

  {errors.employmentType && (
    <p className="text-xs text-red-500">
      {errors.employmentType.message}
    </p>
  )}
</div>
        <Input
          label="Salary"
          type="number"
          min="0"
          placeholder="e.g. 90000"
          error={errors.salary?.message}
          {...register("salary", jobSalaryRules)}
        />
        <Input
          label="Experience"
          placeholder="e.g. 2-4 years"
          error={errors.experience?.message}
          {...register("experience")}
        />
        <Input
          label="Application deadline"
          type="date"
          error={errors.applicationDeadline?.message}
          {...register("applicationDeadline")}
        />
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="status"
            className="text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Status
          </label>
          <select
            id="status"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            {...register("status", jobStatusRules)}
          >
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
          {errors.status && (
            <p className="text-xs text-red-500">{errors.status.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="description"
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          placeholder="Describe the role, responsibilities, and what makes it a great opportunity"
          className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900
            placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
            dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500
            ${errors.description ? "border-red-500" : "border-slate-300 dark:border-slate-700"}`}
          {...register("description", jobDescriptionRules)}
        />
        {errors.description && (
          <p className="text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="requirements"
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Requirements
        </label>
        <textarea
          id="requirements"
          rows={4}
          placeholder={"One requirement per line, e.g.\nBachelor's degree in CS or related field\n3+ years with React"}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
            placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
            dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          {...register("requirements")}
        />
        <p className="text-xs text-slate-400">One requirement per line.</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="skills"
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Skills
        </label>
        <textarea
          id="skills"
          rows={2}
          placeholder="e.g. React, Node.js, MongoDB"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
            placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
            dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          {...register("skills")}
        />
        <p className="text-xs text-slate-400">Comma-separated list of skills.</p>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <Button type="submit" isLoading={submitting}>
          {submitLabel || (job ? "Save changes" : "Post job")}
        </Button>
      </div>
    </form>
  );
};

export default JobForm;
