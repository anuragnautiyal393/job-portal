// import axiosInstance from "../api/axiosInstance.js";

// // POST /applications/:jobId/apply
// // Only the endpoint needed for the Apply Job feature. Uses the single
// // shared axios instance so the Bearer-token interceptor applies here too.
// export const applyToJob = (jobId, payload = {}) =>
//   axiosInstance.post(`/applications/${jobId}/apply`, payload);

// const applicationService = { applyToJob };

// export default applicationService;
import axiosInstance from "../api/axiosInstance.js";

// POST /applications/:jobId/apply
export const applyToJob = (jobId, payload = {}) =>
  axiosInstance.post(`/applications/${jobId}/apply`, payload);

export const getMyApplications = () =>
  axiosInstance.get("/applications/my-applications");

// DELETE /applications/:id/cancel
export const cancelApplication = (id) =>
  axiosInstance.delete(`/applications/${id}/cancel`);



// GET /applications/:jobId/applicants
export const getJobApplicants = (jobId) =>
  axiosInstance.get(`/applications/${jobId}/applicants`);

// PUT /applications/:id/status
export const updateApplicationStatus = (id, payload) =>
  axiosInstance.put(`/applications/${id}/status`, payload);

const applicationService = {
  applyToJob,
  cancelApplication,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
};

export default applicationService;