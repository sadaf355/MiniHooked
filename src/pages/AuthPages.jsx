import React, { useState } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth, useNotification, useSettings } from "../hooks";
import { Button, Input } from "../components";
import { FiMail, FiLock, FiUser, FiArrowLeft } from "react-icons/fi";
import { API_BASE } from "../config/api";

export const LoginPage = () => {
  usePageTitle("Sign in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "us";
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from || "/customer/dashboard";

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");

    // Form validations
    let isValid = true;
    if (!email) {
      setEmailError("Email address is required.");
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please provide a valid email structure (e.g. you@example.com).");
      isValid = false;
    }

    if (!password) {
      setPasswordError("Password is required.");
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must contain at least 6 characters.");
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);
    try {
      const res = await login(email, password, rememberMe);
      if (res.success) {
        showSuccess(`Welcome back, ${res.user.name}!`);
        if (res.user.role?.toLowerCase() === "admin") {
          navigate("/admin/dashboard");
        } else {
          navigate(fromPath, { replace: true });
        }
      } else {
        showError(res.message);
      }
    } catch (err) {
      showError("Login connection failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-5 sm:px-7 py-8 sm:py-10 bg-cream border-2 border-dashed border-cherry/33 rounded-[26px] shadow-md text-left dark:bg-dark-surface dark:border-dark-border">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold text-light-text-main">
          Welcome <span className="it">back</span>
        </h1>
        <p className="text-sm text-light-text-muted mt-2">
          Sign in to your account or open the admin panel.
        </p>
      </div>

      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          iconLeft={<FiMail size={16} />}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordError}
          iconLeft={<FiLock size={16} />}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <label className="min-h-11 inline-flex items-center gap-2 text-light-text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember Me
          </label>
          <Link to="/forgot-password" className="min-h-11 inline-flex items-center px-1 text-primary hover:underline">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" variant="primary" fullWidth size="lg" loading={loading}>
          Sign In
        </Button>
      </form>

      <div className="mt-8 text-center text-xs text-light-text-muted border-t pt-6 dark:border-dark-border font-medium">
        New to {storeName}?{" "}
        <Link
          to="/register"
          state={{ from: location.state?.from }}
          className="min-h-11 inline-flex items-center px-1 text-primary hover:underline font-bold"
        >
          Create Account
        </Link>
      </div>
    </div>
  );
};

export const RegisterPage = () => {
  usePageTitle("Create account");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "us";
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from || "/customer/dashboard";

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setNameError("");
    setEmailError("");
    setPasswordError("");

    let isValid = true;
    if (!name.trim()) {
      setNameError("Full Name coordinates are required.");
      isValid = false;
    }
    if (!email) {
      setEmailError("Email address is required.");
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email format.");
      isValid = false;
    }
    if (!password) {
      setPasswordError("Password is required.");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Password must contain at least 8 characters.");
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError("Password must contain at least one uppercase letter.");
      isValid = false;
    } else if (!/[a-z]/.test(password)) {
      setPasswordError("Password must contain at least one lowercase letter.");
      isValid = false;
    } else if (!/[0-9]/.test(password)) {
      setPasswordError("Password must contain at least one number.");
      isValid = false;
    } else if (!/[^A-Za-z0-9]/.test(password)) {
      setPasswordError("Password must contain at least one special character.");
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);
    try {
      const res = await register(name, email, password);
      if (res.success) {
        showSuccess("Account created successfully! Welcome to the family.");
        navigate(fromPath, { replace: true });
      } else {
        showError(res.message);
      }
    } catch (err) {
      showError("Account registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-5 sm:px-7 py-8 sm:py-10 bg-cream border-2 border-dashed border-cherry/33 rounded-[26px] shadow-md text-left dark:bg-dark-surface dark:border-dark-border">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold text-light-text-main">
          Create <span className="it">account</span>
        </h1>
        <p className="text-sm text-light-text-muted mt-2">
          Join {storeName} to save pieces, track custom work, and check out easily.
        </p>
      </div>

      <form onSubmit={handleRegisterSubmit} className="space-y-4">
        <Input
          label="Your Full Name"
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={nameError}
          iconLeft={<FiUser size={16} />}
          required
        />
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          iconLeft={<FiMail size={16} />}
          required
        />
        <Input
          label="Secure Password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordError}
          iconLeft={<FiLock size={16} />}
          required
        />

        <div className="text-[11px] text-light-text-muted leading-relaxed">
          By signing up, you agree to our{" "}
          <Link to="/terms" className="text-primary hover:underline font-semibold">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="text-primary hover:underline font-semibold">
            Privacy Policies
          </Link>
          .
        </div>

        <Button type="submit" variant="primary" fullWidth size="lg" loading={loading}>
          Create Account
        </Button>
      </form>

      <div className="mt-8 text-center text-xs text-light-text-muted border-t pt-6 dark:border-dark-border font-medium">
        Already have an account?{" "}
        <Link
          to="/login"
          state={{ from: location.state?.from }}
          className="min-h-11 inline-flex items-center px-1 text-primary hover:underline font-bold"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};

export const ForgotPasswordPage = () => {
  usePageTitle("Forgot password");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useNotification();

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setEmailError("");

    if (!email) {
      setEmailError("Email is required.");
      return;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email coordinates.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Could not send reset instructions.");
      setIsSubmitted(true);
      showSuccess(result.message || "If the account exists, reset instructions have been sent.");
    } catch (err) {
      showError(err.message || "Could not send reset instructions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-5 sm:px-7 py-8 sm:py-10 bg-cream border-2 border-dashed border-cherry/33 rounded-[26px] shadow-md text-left dark:bg-dark-surface dark:border-dark-border">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold text-light-text-main">
          Reset <span className="it">password</span>
        </h1>
        <p className="text-sm text-light-text-muted mt-2">
          Enter your email to receive reset instructions.
        </p>
      </div>

      {isSubmitted ? (
        <div className="space-y-6 text-center">
          <div className="text-5xl text-cherry dark:text-[#f27a8b]">✉️</div>
          <h3 className="font-serif font-semibold text-xl text-light-text-main">
            Instructions Sent!
          </h3>
          <p className="text-sm text-light-text-muted leading-relaxed">
            Check your email address inbox for a custom URL to securely reset your password loop.
          </p>
          <Link to="/login" className="inline-flex w-full">
            <Button variant="outline" fullWidth>
              Back to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleResetSubmit} className="space-y-4">
          <Input
            label="Your Account Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
            iconLeft={<FiMail size={16} />}
            required
          />
          <Button type="submit" variant="primary" fullWidth size="lg" loading={loading}>
            Send Reset Instructions
          </Button>
          <div className="text-center pt-2">
            <Link
              to="/login"
              className="min-h-11 text-xs text-light-text-muted hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              <FiArrowLeft /> Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
export const ResetPasswordPage = () => {
  usePageTitle("Reset password");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      showError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Password reset failed.");
      showSuccess("Password reset. Please sign in.");
      navigate("/login");
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="w-full max-w-md mx-auto px-5 sm:px-7 py-8 sm:py-10 bg-cream border-2 border-dashed border-cherry/33 rounded-[26px] shadow-md text-left dark:bg-dark-surface dark:border-dark-border">
      <h1 className="text-3xl font-serif font-semibold mb-2">Choose a new password</h1>
      <p className="text-xs text-light-text-muted mb-6">
        Your reset link is valid for 30 minutes and can only be used once.
      </p>
      {!token ? (
        <p className="text-sm text-primary dark:text-blush">This reset link is missing. Request a new one.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
          />
          <Button type="submit" fullWidth loading={loading}>
            Reset password
          </Button>
        </form>
      )}
    </div>
  );
};

export default LoginPage;
