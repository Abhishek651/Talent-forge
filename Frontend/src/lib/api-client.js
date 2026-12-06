import axios from "axios";

/**
 * Shared axios instance for the app's backend API.
 *
 * The session lives in an httpOnly cookie that expires after 24h. When it is
 * missing or expired the backend answers 401. Without handling that, the SPA
 * keeps the old in-memory user/report list and individual requests fail with
 * whatever page-specific message is shown (for example "No Reports Found"),
 * which is misleading. We broadcast an "auth:unauthorized" event so the auth
 * provider can clear the stale user and send the person back to login.
 */
const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL}/api/`,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default apiClient;
