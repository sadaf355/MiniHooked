import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/auth`;
const ADDRESS_URL = `${API_BASE}/addresses`;
const ACTIVE_USER_KEY = "minihooked_active_user";
const ACCESS_TOKEN_KEY = "minihooked_token";
const REFRESH_TOKEN_KEY = "minihooked_refresh_token";

const getHeaders = () => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const AuthService = {
  login: async (email, password, rememberMe = false) => {
    try {
      if (rememberMe) {
        sessionStorage.removeItem("minihooked_session_only");
      } else {
        sessionStorage.setItem("minihooked_session_only", "true");
      }

      const response = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const res = await response.json();

      if (!res.success) {
        return { success: false, message: res.message || "Invalid credentials." };
      }

      // Save tokens and active user session details
      localStorage.setItem(ACCESS_TOKEN_KEY, res.data.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refreshToken);
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(res.data.user));

      return {
        success: true,
        user: res.data.user,
        role: res.data.user.role,
        dashboardUrl: res.data.dashboardUrl,
      };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  },

  register: async (name, email, password, rememberMe = false) => {
    try {
      if (rememberMe) {
        sessionStorage.removeItem("minihooked_session_only");
      } else {
        sessionStorage.setItem("minihooked_session_only", "true");
      }

      const response = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          confirmPassword: password,
          rememberMe,
        }),
      });

      const res = await response.json();

      if (!res.success) {
        return { success: false, message: res.message || "Registration failed." };
      }

      localStorage.setItem(ACCESS_TOKEN_KEY, res.data.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refreshToken);
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(res.data.user));

      return {
        success: true,
        user: res.data.user,
        dashboardUrl: res.data.dashboardUrl,
      };
    } catch (err) {
      return { success: false, message: "Connection to auth server failed." };
    }
  },

  logout: async () => {
    try {
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ refreshToken }),
      });
    } catch (err) {
      console.warn("Logout request failed, clearing client session anyway.");
    } finally {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
    return { success: true };
  },

  getActiveSession: async () => {
    try {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (!token) return null;

      const response = await fetch(`${BASE_URL}/me`, {
        method: "GET",
        headers: getHeaders(),
      });

      const res = await response.json();

      if (res.success) {
        // Expose user details matching current frontend structure
        const userObj = {
          ...res.data.user,
          avatar: res.data.user.profileImage || "",
          joinedDate: res.data.user.createdAt,
          addresses: res.data.user.addresses || [],
        };
        localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(userObj));
        return userObj;
      }

      // If unauthorized (access token expired), attempt auto-refresh rotation
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (refreshToken) {
        const refreshResponse = await fetch(`${BASE_URL}/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        const refreshRes = await refreshResponse.json();
        if (refreshRes.success) {
          localStorage.setItem(ACCESS_TOKEN_KEY, refreshRes.data.accessToken);
          localStorage.setItem(REFRESH_TOKEN_KEY, refreshRes.data.refreshToken);

          // Re-fetch details using new access token
          return AuthService.getActiveSession();
        }
      }

      // Clear sessions if invalid
      AuthService.logout();
      return null;
    } catch (err) {
      // Offline fallback: load cached active user session
      const active = localStorage.getItem(ACTIVE_USER_KEY);
      return active ? JSON.parse(active) : null;
    }
  },

  // Profile and address management (real backend calls)
  updateProfile: async (userId, profileData) => {
    try {
      const response = await fetch(`${BASE_URL}/me`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(profileData),
      });
      const res = await response.json();
      if (!res.success) {
        return { success: false, message: res.message || "Failed to update profile." };
      }
      // Keep the cached active user (which also carries addresses) in sync
      const active = localStorage.getItem(ACTIVE_USER_KEY);
      const merged = active ? { ...JSON.parse(active), ...res.data.user } : res.data.user;
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(merged));
      return { success: true, user: merged };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  },

  addAddress: async (userId, addressData) => {
    try {
      const response = await fetch(`${ADDRESS_URL}`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(addressData),
      });
      const res = await response.json();
      if (!res.success) {
        return { success: false, message: res.message || "Failed to save address." };
      }
      const active = localStorage.getItem(ACTIVE_USER_KEY);
      const user = active ? JSON.parse(active) : null;
      const updatedUser = user
        ? {
            ...user,
            addresses: [
              ...(user.addresses || []).map((a) => ({
                ...a,
                isDefault: res.data.address.isDefault ? false : a.isDefault,
              })),
              res.data.address,
            ],
          }
        : null;
      if (updatedUser) localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(updatedUser));
      return { success: true, user: updatedUser, address: res.data.address };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  },

  updateAddress: async (userId, addressId, addressData) => {
    try {
      const response = await fetch(`${ADDRESS_URL}/${addressId}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(addressData),
      });
      const res = await response.json();
      if (!res.success) {
        return { success: false, message: res.message || "Failed to update address." };
      }
      const active = localStorage.getItem(ACTIVE_USER_KEY);
      const user = active ? JSON.parse(active) : null;
      const updatedUser = user
        ? {
            ...user,
            addresses: user.addresses.map((a) =>
              a.id === addressId
                ? res.data.address
                : { ...a, isDefault: res.data.address.isDefault ? false : a.isDefault },
            ),
          }
        : null;
      if (updatedUser) localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  },

  deleteAddress: async (userId, addressId) => {
    try {
      const response = await fetch(`${ADDRESS_URL}/${addressId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (!res.success) {
        return { success: false, message: res.message || "Failed to delete address." };
      }
      const active = localStorage.getItem(ACTIVE_USER_KEY);
      const user = active ? JSON.parse(active) : null;
      const updatedUser = user ? { ...user, addresses: res.data.addresses } : null;
      if (updatedUser) localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  },
};

export default AuthService;
