import axiosInstance from "./axiosInstance";

// POST /applications/:jobId/apply
export const applyToJob = (jobId, payload) =>
  axiosInstance.post(`/applications/${jobId}/apply`, payload);

// DELETE /applications/:id/cancel
export const cancelApplication = (id) =>
  axiosInstance.delete(`/applications/${id}/cancel`);

// GET /applications/my-applications
export const getMyApplications = () =>
  axiosInstance.get("/applications/my-applications");

// GET /applications/:jobId/applicants
export const getJobApplicants = (jobId) =>
  axiosInstance.get(`/applications/${jobId}/applicants`);

// PUT /applications/:id/status
// payload: { status } - value must match backend-accepted status enum
export const updateApplicationStatus = (id, payload) =>
  axiosInstance.put(`/applications/${id}/status`, payload);
