import axiosInstance from "../api/axiosInstance.js";

// Only the two documented, already-working job endpoints. Uses the single
// shared axios instance (src/api/axiosInstance.js) so the Bearer-token
// request interceptor and 401 response interceptor apply here too.

// GET /jobs
// params: optional query object (e.g. { search, employmentType, page }).
// The backend contract for query params isn't documented here, so callers
// that need search/filter/pagination should treat the response as the
// full list and handle it client-side rather than relying on the server
// to interpret these params.
export const getJobs = (params) => axiosInstance.get("/jobs", { params });

// GET /jobs/:id
export const getJobById = (id) => axiosInstance.get(`/jobs/${id}`);

// GET /jobs/recruiter/my-jobs
// Returns every job posted by the currently logged-in recruiter.
export const getMyJobs = () => axiosInstance.get("/jobs/recruiter/my-jobs");

// POST /jobs
// payload must include every backend-supported field the recruiter filled in.
export const createJob = (payload) => axiosInstance.post("/jobs", payload);

// PUT /jobs/:id
export const updateJob = (id, payload) =>
  axiosInstance.put(`/jobs/${id}`, payload);

// DELETE /jobs/:id
export const deleteJob = (id) => axiosInstance.delete(`/jobs/${id}`);

const jobService = {
  getJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
};

export default jobService;