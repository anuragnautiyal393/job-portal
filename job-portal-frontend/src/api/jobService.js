import axiosInstance from "./axiosInstance";

// GET /jobs
// params: optional query params object (filters, pagination, etc.)
export const getJobs = (params) => axiosInstance.get("/jobs", { params });

// GET /jobs/:id
export const getJobById = (id) => axiosInstance.get(`/jobs/${id}`);

// POST /jobs
export const createJob = (payload) => axiosInstance.post("/jobs", payload);

// PUT /jobs/:id
export const updateJob = (id, payload) =>
  axiosInstance.put(`/jobs/${id}`, payload);

// DELETE /jobs/:id
export const deleteJob = (id) => axiosInstance.delete(`/jobs/${id}`);

// GET /jobs/recruiter/my-jobs
export const getMyPostedJobs = () =>
  axiosInstance.get("/jobs/recruiter/my-jobs");
