
import React, { useState } from "react";
import { ThemeToggle } from "../components/ThemeToggle";
import { api } from "../api";
import {
  Terminal,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

export function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        await api.register({
          name: formData.name,
          username: formData.username,
          email: formData.email,
          password: formData.password,
        });
      }

      const loginData = await api.login({
        username: formData.username,
        password: formData.password,
      });

      localStorage.setItem("token", loginData.token);
      localStorage.setItem("user", JSON.stringify(loginData.user));

      onAuthSuccess();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-white text-zinc-900 dark:bg-black dark:text-white flex justify-center items-center px-4 transition-colors duration-200">

      {/* Theme Toggle */}
      <div className="absolute right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 space-y-6 transition-colors duration-200">

        {/* Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Terminal className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
            DevIssues Portal
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Technical Issue Tracker & Solutions
          </p>
        </div>

        {/* Login / Register Tabs */}
        <div className="flex rounded-xl bg-zinc-200 dark:bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setShowPassword(false);
            }}
            className={`flex-1 py-2 text-xs rounded-lg transition-colors ${
              mode === "login"
                ? "bg-indigo-600 text-white"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
              setShowPassword(false);
            }}
            className={`flex-1 py-2 text-xs rounded-lg transition-colors ${
              mode === "register"
                ? "bg-indigo-600 text-white"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          {mode === "register" && (
            <div>
              <label className="block text-xs mb-1 text-zinc-700 dark:text-zinc-300">
                Full Name
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Your full name"
                className="w-full p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Username */}
          <div>
            <label className="block text-xs mb-1 text-zinc-700 dark:text-zinc-300">
              Username or Email
            </label>

            <input
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
              placeholder="Username or email"
              className="w-full p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Email */}
          {mode === "register" && (
            <div>
              <label className="block text-xs mb-1 text-zinc-700 dark:text-zinc-300">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Email address"
                className="w-full p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-xs mb-1 text-zinc-700 dark:text-zinc-300">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                minLength={6}
                placeholder="Password"
                className="w-full p-3 pr-12 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-indigo-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-indigo-600 hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
          >
            {loading
              ? "Processing..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AuthView;
