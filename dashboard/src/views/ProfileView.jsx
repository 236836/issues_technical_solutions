
import React, { useState, useEffect } from "react";
import { Award, Mail, Shield } from "lucide-react";
import { api } from "../api";

export default function ProfileView({ userId, currentUser }) {
  const [user, setUser] = useState(null);
  const [myIssues, setMyIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);

      try {
        let storedUser = {};

        try {
          storedUser = JSON.parse(
            localStorage.getItem("user") || "{}"
          );
        } catch {
          storedUser = {};
        }

        const profileUser = currentUser || storedUser;

        const profile = {
          id: userId ?? profileUser.id ?? profileUser.ID,
          name: profileUser.name || profileUser.Name || "Developer",
          username:
            profileUser.username ||
            profileUser.Username ||
            "developer",
          email:
            profileUser.email ||
            profileUser.Email ||
            "Not provided",
          role:
            profileUser.role ||
            profileUser.Role ||
            "Developer",
          bio:
            profileUser.bio ||
            profileUser.Bio ||
            "No bio added yet.",
          reputation:
            profileUser.reputation ??
            profileUser.Reputation ??
            0,
          image:
            profileUser.profile_image ||
            profileUser.profileImage ||
            profileUser.avatar ||
            profileUser.avatar_url ||
            "",
        };

        if (!cancelled) {
          setUser(profile);
        }

        // Load issues only for calculating statistics
        const response = await api.getIssues();

        let issueList = [];

        if (Array.isArray(response)) {
          issueList = response;
        } else if (Array.isArray(response?.issues)) {
          issueList = response.issues;
        } else if (Array.isArray(response?.data)) {
          issueList = response.data;
        }

        const targetUserId = userId ?? profile.id;

        const filteredIssues = issueList.filter((issue) => {
          const issueUserId =
            issue.user_id ??
            issue.UserID ??
            issue.userId ??
            issue.user?.id ??
            issue.User?.ID;

          return (
            targetUserId != null &&
            issueUserId != null &&
            Number(issueUserId) === Number(targetUserId)
          );
        });

        if (!cancelled) {
          setMyIssues(filteredIssues);
        }

      } catch (err) {
        console.error("Profile loading error:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [userId, currentUser]);

  if (loading || !user) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        Loading developer profile...
      </div>
    );
  }

  // Calculate actual statistics
  const totalIssues = myIssues.length;

  const resolvedIssues = myIssues.filter((issue) => {
    const status = String(
      issue.status || issue.Status || ""
    ).toLowerCase();

    return ["resolved", "solved", "closed"].includes(status);
  }).length;

  const totalSnippets = myIssues.reduce((total, issue) => {
    const snippets =
      issue.code_snippets || issue.Code_Snippets || [];

    return total + (
      Array.isArray(snippets) ? snippets.length : 0
    );
  }, 0);

  return (
    <div className="space-y-6 max-w-4xl">

      {/* Profile Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-6">

        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            className="w-20 h-20 rounded-2xl object-cover border border-slate-700"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="flex-1 text-center sm:text-left space-y-2">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">

            <div>
              <h1 className="text-xl font-bold text-slate-100">
                {user.name}
              </h1>

              <p className="text-xs text-slate-400">
                @{user.username}
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 self-center sm:self-auto">
              <Shield className="w-3.5 h-3.5" />
              {user.role}
            </span>

          </div>

          <p className="text-xs text-slate-300">
            {user.bio}
          </p>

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

      {/* Dynamic Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">
            Total Issues
          </p>

          <p className="text-2xl font-bold text-slate-100 mt-1">
            {totalIssues}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">
            Resolved Issues
          </p>

          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {resolvedIssues}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400">
            Code Snippets Shared
          </p>

          <p className="text-2xl font-bold text-indigo-400 mt-1">
            {totalSnippets}
          </p>
        </div>

      </div>

    </div>
  );
}

export { ProfileView };
