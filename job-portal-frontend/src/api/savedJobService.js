import axiosInstance from "./axiosInstance";

// GET /saved-jobs
export const getSavedJobs = () => axiosInstance.get("/saved-jobs");

// POST /saved-jobs/:jobId
export const saveJob = (jobId) =>
  axiosInstance.post(`/saved-jobs/${jobId}`);

// DELETE /saved-jobs/:jobId
export const unsaveJob = (jobId) =>
  axiosInstance.delete(`/saved-jobs/${jobId}`);
