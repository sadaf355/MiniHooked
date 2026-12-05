// Single source of truth for the backend API's base URL.
// In development this falls back to your local backend.
// In production, set VITE_API_URL in your hosting provider's environment
// variables (e.g. https://api.yourdomain.com) — Vite bakes it into the build.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const API_BASE = `${API_URL}/api/v1`;

export default API_BASE;
