// Centralized localStorage access for the JWT.
// Kept in sync with the key used by src/api/axiosInstance.js so a token
// written or read from either module always refers to the same value.
const TOKEN_KEY = "jwt_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const hasToken = () => Boolean(getToken());

const tokenStorage = {
  get: getToken,
  set: setToken,
  clear: clearToken,
  has: hasToken,
};

export default tokenStorage;