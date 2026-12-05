import AuthService from "../services/auth.service.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookie.js";
import { sendSuccess, sendError } from "../utils/response.js";
import AppError from "../utils/AppError.js";

/**
 * Controller: Register Customer Account
 */
export const forgotPassword = async (req, res, next) => {
  try {
    await AuthService.requestPasswordReset(req.body.email);
    return sendSuccess(
      res,
      "If an account exists for that email, password reset instructions have been sent.",
    );
  } catch (err) {
    next(err);
  }
};
export const resetPassword = async (req, res, next) => {
  try {
    await AuthService.resetPassword(req.body.token, req.body.password);
    return sendSuccess(res, "Password reset successfully. You can now sign in.");
  } catch (err) {
    next(err);
  }
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, rememberMe } = req.body;

    const result = await AuthService.register({ name, email, password, phone });

    // Set secure HTTP-only cookies
    setAuthCookies(res, result.accessToken, result.refreshToken, rememberMe);

    const { password: _, ...userWithoutPassword } = result.user;

    return sendSuccess(
      res,
      "Account registration completed successfully.",
      {
        user: userWithoutPassword,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        dashboardUrl: "/customer/dashboard",
      },
      201,
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Authenticate Login Credentials
 */
export const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    const result = await AuthService.login(email, password);

    // Set secure HTTP-only cookies
    setAuthCookies(res, result.accessToken, result.refreshToken, rememberMe);

    const { password: _, ...userWithoutPassword } = result.user;

    const dashboardUrl = result.user.role === "ADMIN" ? "/admin/dashboard" : "/customer/dashboard";

    return sendSuccess(res, "Sign In successful.", {
      user: userWithoutPassword,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      dashboardUrl,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Terminate session session
 */
export const logout = async (req, res, next) => {
  try {
    // Look for refresh token in cookies or body to delete from DB
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    await AuthService.logout(refreshToken);

    // Clear cookie headers
    clearAuthCookies(res);

    return sendSuccess(res, "Session ended successfully.");
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Rotate Refresh Token
 */
export const refresh = async (req, res, next) => {
  try {
    const oldRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!oldRefreshToken) {
      throw new AppError("Refresh token is required.", 400);
    }

    const result = await AuthService.refresh(oldRefreshToken);

    const rememberMe = req.body?.rememberMe ?? true;

    // Re-set new rotated token cookies
    setAuthCookies(res, result.accessToken, result.refreshToken, rememberMe);

    return sendSuccess(res, "Tokens refreshed successfully.", {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Retrieve Logged User Details & counts
 */
export const getMe = async (req, res, next) => {
  try {
    // req.user attached by authenticate middleware
    const result = await AuthService.getCurrentUser(req.user.id);
    return sendSuccess(res, "Current authenticated user profile details.", result);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Update Logged-In User's Own Profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await AuthService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, "Profile updated successfully.", { user });
  } catch (err) {
    next(err);
  }
};

export default {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};
