import React, { createContext, useState, useContext, useEffect } from "react";
import { AuthService } from "../services";
import { CartService, WishlistService } from "../services";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth active session
  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true);
        const session = await AuthService.getActiveSession();
        setUser(session);
      } catch (err) {
        console.error("Auth initialization failed:", err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const res = await AuthService.login(email, password, rememberMe);
    if (res.success) {
      // Fold in anything added while browsing as a guest before this login,
      // then update auth state so Cart/Wishlist providers fetch the merged lists.
      await Promise.all([CartService.mergeGuestCart(), WishlistService.mergeGuestWishlist()]);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password, rememberMe = false) => {
    const res = await AuthService.register(name, email, password, rememberMe);
    if (res.success) {
      await Promise.all([CartService.mergeGuestCart(), WishlistService.mergeGuestWishlist()]);
      setUser(res.user);
    }
    return res;
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    if (!user) return { success: false, message: "Not authenticated" };
    const res = await AuthService.updateProfile(user.id, profileData);
    if (res.success) {
      setUser(res.user);
    }
    return res;
  };

  const addAddress = async (address) => {
    if (!user) return { success: false, message: "Not authenticated" };
    const res = await AuthService.addAddress(user.id, address);
    if (res.success) {
      setUser(res.user);
    }
    return res;
  };

  const updateAddress = async (addressId, updatedAddress) => {
    if (!user) return;
    const res = await AuthService.updateAddress(user.id, addressId, updatedAddress);
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const deleteAddress = async (addressId) => {
    if (!user) return { success: false, message: "Not authenticated" };
    const res = await AuthService.deleteAddress(user.id, addressId);
    if (res.success) {
      setUser(res.user);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role?.toLowerCase() === "admin",
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
export default AuthContext;
