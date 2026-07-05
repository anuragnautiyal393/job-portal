import axiosInstance from "./axiosInstance";

// GET /users/profile
export const getUserProfile = () => axiosInstance.get("/users/profile");

// PUT /users/profile
export const updateUserProfile = (payload) =>
  axiosInstance.put("/users/profile", payload);

// PUT /users/profile/photo
// Expects FormData containing the photo file field the backend requires.
export const updateProfilePhoto = (formData) =>
  axiosInstance.put("/users/profile/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// GET /users/resume
export const getResume = () => axiosInstance.get("/users/resume");

// POST /users/resume
// Expects FormData containing the resume file field the backend requires.
export const uploadResume = (formData) =>
  axiosInstance.post("/users/resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// DELETE /users/resume
export const deleteResume = () => axiosInstance.delete("/users/resume");
