import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { FiAlertCircle } from "react-icons/fi";
import jobService from "../../services/jobService.js";
import JobFilters from "../../components/jobs/JobFilters.jsx";
import JobList from "../../components/jobs/JobList.jsx";
import Button from "../../components/ui/Button.jsx";

const PAGE_SIZE = 9;

// Normalizes whatever envelope shape the backend wraps the array in:
//   [ ...jobs ]
//   { data: [ ...jobs ] }
//   { jobs: [ ...jobs ] }
//   { data: { jobs: [ ...jobs ] } }
const extractJobs = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  return [];
};

const JobsPage = () => {
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState(
    () => searchParams.get("location") || "",
  );

  const [employmentType, setEmploymentType] = useState("");
  const [page, setPage] = useState(1);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await jobService.getJobs();
      setJobs(extractJobs(response.data));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to load jobs. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Distinct employment types found in the loaded jobs — avoids hardcoding
  // an enum that isn't documented for this backend.
  const employmentTypes = useMemo(() => {
    const values = jobs.map((job) => job.employmentType).filter(Boolean);
    return Array.from(new Set(values));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();
    const locationTerm = location.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch =
        !term ||
        job.title?.toLowerCase().includes(term) ||
        job.company?.toLowerCase().includes(term);
      const matchesLocation =
        !locationTerm || job.location?.toLowerCase().includes(locationTerm);
      const matchesType =
        !employmentType || job.employmentType === employmentType;
      return matchesSearch && matchesLocation && matchesType;
    });
  }, [jobs, search, location, employmentType]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedJobs = filteredJobs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleLocationChange = (value) => {
    setLocation(value);
    setPage(1);
  };

  const handleEmploymentTypeChange = (value) => {
    setEmploymentType(value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setEmploymentType("");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Find your next job
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Browse current openings from companies hiring right now.
            </p>
          </div>
    
          <div className="mb-6">
            <JobFilters
              search={search}
              onSearchChange={handleSearchChange}
              location={location}
              onLocationChange={handleLocationChange}
              employmentType={employmentType}
              onEmploymentTypeChange={handleEmploymentTypeChange}
              employmentTypes={employmentTypes}
              onClear={handleClearFilters}
            />
          </div>
    
          {error ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900/40 dark:bg-red-900/10">
              <FiAlertCircle className="text-red-500" size={28} />
              <p className="text-sm font-medium text-red-700 dark:text-red-400">
                {error}
              </p>
              <Button variant="outline" size="sm" onClick={fetchJobs}>
                Try again
              </Button>
            </div>
          ) : (
            <>
              <JobList
                jobs={paginatedJobs}
                loading={loading}
                hasActiveFilters={Boolean(search) || Boolean(location) || Boolean(employmentType)}
                onClearFilters={handleClearFilters}
              />
    
              {!loading && filteredJobs.length > PAGE_SIZE && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      );
    };
    
    export default JobsPage;
    