import env from "../config/env.js";

/**
 * Attaches Access and Refresh tokens to HTTP-Only secure cookies.
 * If rememberMe is false, maxAge is not set, resulting in session-only cookies.
 */
export const setAuthCookies = (res, accessToken, refreshToken, rememberMe = false) => {
  const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };

  const accessOptions = { ...cookieOptions };
  const refreshOptions = { ...cookieOptions };

  // If Remember Me is active, persist tokens. Otherwise, leave as session-only.
  if (rememberMe === true || rememberMe === "true") {
    accessOptions.maxAge = 15 * 60 * 1000; // 15 mins in ms
    refreshOptions.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
  }

  res.cookie("accessToken", accessToken, accessOptions);
  res.cookie("refreshToken", refreshToken, refreshOptions);
};

/**
 * Clears authentication cookies from client headers on logout.
 */
export const clearAuthCookies = (res) => {
  const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
};

export default {
  setAuthCookies,
  clearAuthCookies,
};
