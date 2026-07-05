import axiosInstance from "../api/axiosInstance.js";

// Only the four documented auth endpoints. Uses the single shared axios
// instance (src/api/axiosInstance.js) so the Bearer-token request
// interceptor and 401 response interceptor apply here too.

// POST /auth/register
// payload shape must match backend exactly, e.g. { name, email, password, role }
export const registerUser = (payload) =>
  axiosInstance.post("/auth/register", payload);

// POST /auth/login
// payload: { email, password }
export const loginUser = (payload) =>
  axiosInstance.post("/auth/login", payload);

// POST /auth/logout
export const logoutUser = () => axiosInstance.post("/auth/logout");

// GET /auth/me
export const getCurrentUser = () => axiosInstance.get("/auth/me");

const authService = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
};

export default authService;