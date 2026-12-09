import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  withCredentials: true,
});

/**
 * Normalizes Axios/network errors into `{ success: false, message }` so Redux
 * thunks and UI handlers can rely on a single structured error shape.
 */
export function getApiErrorPayload(error, fallbackMessage) {
  const data = error?.response?.data;
  if (data && typeof data === "object" && data.message) {
    return data;
  }
  if (typeof data === "string" && data.trim()) {
    return { success: false, message: data };
  }
  return { success: false, message: fallbackMessage };
}

export default api;
