import React, { useState, useEffect } from "react";
import { Award, Mail, Shield } from "lucide-react";

export default function ProfileView({ userId, currentUser }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let storedUser = {};
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        storedUser = JSON.parse(stored);
      } catch (e) {
        storedUser = {};
      }
    }

    const fallbackUser = {
      name: storedUser.name || currentUser?.name || "Developer",
      username: storedUser.username || currentUser?.username || "developer",
      email: storedUser.email || currentUser?.email || "dev@example.com",
      role: storedUser.role || currentUser?.role || "Full Stack Developer",
      reputation: storedUser.reputation || 10,
      joinedDate: storedUser.joinedDate || "Recent",
      bio: storedUser.bio || "Full stack developer resolving technical issues.",
    };

    setUser(fallbackUser);
    setLoading(false);
  }, [userId, currentUser]);

  if (loading || !user) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        Loading developer profile and reputation record...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile Header Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-slate-100">{user.name}</h1>
              <p className="text-xs text-slate-400">@{user.username}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 self-center sm:self-auto">
              <Shield className="w-3.5 h-3.5" />
              {user.role}
            </span>
          </div>
          <p className="text-xs text-slate-300">{user.bio}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-2">
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              {user.email}
            </span>
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              {user.reputation} Reputation Points
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Resolved Issues</p>
          <p className="text-2xl font-bold text-slate-100 mt-1">12</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Reputation Rank</p>
          <p className="text-2xl font-bold text-indigo-400 mt-1">#1 Top Contributor</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">Code Snippets Shared</p>
          <p className="text-2xl font-bold text-slate-100 mt-1">28</p>
        </div>
      </div>
    </div>
  );
}

export { ProfileView };