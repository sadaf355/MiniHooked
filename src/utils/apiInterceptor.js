const authKeys = ["minihooked_token", "minihooked_refresh_token", "minihooked_active_user"];
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Intercept LocalStorage to redirect to SessionStorage if rememberMe is false
const originalGetItem = localStorage.getItem;
const originalSetItem = localStorage.setItem;
const originalRemoveItem = localStorage.removeItem;

localStorage.getItem = function (key) {
  if (authKeys.includes(key)) {
    const sessionOnly = sessionStorage.getItem("minihooked_session_only");
    if (sessionOnly === "true") {
      return sessionStorage.getItem(key);
    }
  }
  return originalGetItem.call(localStorage, key);
};

localStorage.setItem = function (key, value) {
  if (authKeys.includes(key)) {
    const sessionOnly = sessionStorage.getItem("minihooked_session_only");
    if (sessionOnly === "true") {
      return sessionStorage.setItem(key, value);
    }
  }
  return originalSetItem.call(localStorage, key, value);
};

localStorage.removeItem = function (key) {
  if (authKeys.includes(key)) {
    sessionStorage.removeItem(key);
  }
  return originalRemoveItem.call(localStorage, key);
};

// Global Fetch Interceptor to handle expired tokens gracefully
const originalFetch = window.fetch;
window.fetch = async (url, options = {}) => {
  // If the request includes headers and authorization, make sure it pulls the correct active token dynamically.
  if (options.headers && (options.headers["Authorization"] || options.headers["authorization"])) {
    const activeToken = localStorage.getItem("minihooked_token"); // dynamically patched resolution
    if (activeToken) {
      if (options.headers["Authorization"]) {
        options.headers["Authorization"] = `Bearer ${activeToken}`;
      } else {
        options.headers["authorization"] = `Bearer ${activeToken}`;
      }
    }
  }

  let response = await originalFetch(url, options);

  // Catch 401 errors, but exclude login, register, and refresh endpoints to prevent loops
  const isAuthUrl = url.includes("/login") || url.includes("/register") || url.includes("/refresh");
  if (response.status === 401 && !isAuthUrl) {
    const refreshToken = localStorage.getItem("minihooked_refresh_token"); // dynamically retrieved
    if (refreshToken) {
      try {
        const refreshResponse = await originalFetch(`${API_URL}/api/v1/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        const refreshRes = await refreshResponse.json();
        if (refreshRes.success) {
          // Token rotation successful! Save new tokens
          localStorage.setItem("minihooked_token", refreshRes.data.accessToken);
          localStorage.setItem("minihooked_refresh_token", refreshRes.data.refreshToken);

          // Retry the request with the new authorization header
          const newHeaders = { ...options.headers };
          if (newHeaders["Authorization"]) {
            newHeaders["Authorization"] = `Bearer ${refreshRes.data.accessToken}`;
          } else {
            newHeaders["authorization"] = `Bearer ${refreshRes.data.accessToken}`;
          }

          return originalFetch(url, { ...options, headers: newHeaders });
        } else {
          // Refresh token expired or invalid, log out
          localStorage.removeItem("minihooked_token");
          localStorage.removeItem("minihooked_refresh_token");
          localStorage.removeItem("minihooked_active_user");
          window.location.href = "/login";
        }
      } catch (err) {
        console.error("Auto refresh token failed:", err);
      }
    }
  }

  return response;
};
