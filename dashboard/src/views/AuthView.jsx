
import React, { useState } from "react";
import { api } from "../api";
import { Terminal, AlertCircle } from "lucide-react";

export function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    bio: "",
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
          bio: formData.bio,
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
    <div className="min-h-screen bg-black text-white flex justify-center items-center px-4">

      <div className="max-w-md w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-8 space-y-6">

        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Terminal className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-bold">DevIssues Portal</h1>

          <p className="text-xs text-zinc-400">
            Technical Issue Tracker & Solutions
          </p>
        </div>

        <div className="flex rounded-xl bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs rounded-lg ${
              mode === "login"
                ? "bg-indigo-600 text-white"
                : "text-zinc-400"
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs rounded-lg ${
              mode === "register"
                ? "bg-indigo-600 text-white"
                : "text-zinc-400"
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950 border border-rose-800 text-rose-300 text-xs flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {mode === "register" && (
            <div>
              <label className="block text-xs mb-1">Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Your full name"
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs mb-1">
              Username or Email
            </label>

            <input
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
              placeholder="Username or email"
              className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Email address"
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              minLength={6}
              placeholder="Password"
              className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs mb-1">Bio (Optional)</label>
              <input
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Your developer bio"
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold disabled:opacity-50"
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
