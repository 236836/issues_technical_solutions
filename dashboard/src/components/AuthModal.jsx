
import React, { useState } from "react";
import { api } from "../api";
import {
  X,
  LogIn,
  UserPlus,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
} from "lucide-react";

export function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    name: "",
    username: "",
    email: "",
    bio: "",
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let response;

      if (mode === "login") {
        if (!formData.identifier || !formData.password) {
          throw new Error(
            "Please enter your email/username and password."
          );
        }

        response = await api.login(
          formData.identifier,
          formData.password
        );
      } else {
        if (
          !formData.name ||
          !formData.username ||
          !formData.email ||
          !formData.password
        ) {
          throw new Error("Please fill in all required fields.");
        }

        response = await api.register(formData);
      }

      onAuthSuccess(response.user);
      onClose();
    } catch (err) {
      setError(
        err.message ||
          "Authentication failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Password field with visible eye toggle
  const renderPasswordField = () => (
    <div className="w-full">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Password {mode === "signup" && "*"}
      </label>

      <div className="relative w-full">
        <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          autoComplete={
            mode === "login"
              ? "current-password"
              : "new-password"
          }
          required
          className="block w-full rounded-lg border border-slate-300 bg-slate-50 py-3 pl-10 pr-14 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword((previous) => !previous)
          }
          aria-label={
            showPassword ? "Hide password" : "Show password"
          }
          title={showPassword ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-slate-600 bg-slate-800 text-white shadow-sm hover:bg-indigo-600"
        >
          {showPassword ? (
            <EyeOff
              size={20}
              strokeWidth={2.5}
              className="block"
            />
          ) : (
            <Eye
              size={20}
              strokeWidth={2.5}
              className="block"
            />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f172a]">

        {/* Header Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setShowPassword(false);
            }}
            className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-4 text-sm font-semibold transition-colors ${
              mode === "login"
                ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/20 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
              setShowPassword(false);
            }}
            className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-4 text-sm font-semibold transition-colors ${
              mode === "signup"
                ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/20 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Create Account
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <>
              {/* Email or Username */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email or Username
                </label>

                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    name="identifier"
                    value={formData.identifier}
                    onChange={handleChange}
                    placeholder="Email or username"
                    autoComplete="username"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Login Password */}
              {renderPasswordField()}
            </>
          ) : (
            <>
              {/* Full Name and Username */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    autoComplete="name"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Username *
                  </label>

                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Username"
                    autoComplete="username"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email *
                </label>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email address"
                    autoComplete="email"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Register Password */}
              {renderPasswordField()}
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-medium text-white shadow-md transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : mode === "login"
                ? "Sign In"
                : "Register Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
