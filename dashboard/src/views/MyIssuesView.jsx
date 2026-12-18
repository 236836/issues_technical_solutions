
import React, { useEffect, useState } from "react";
import {
  FileQuestion,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import { api } from "../api";

export default function MyIssuesView({ currentUser, onSelectIssue }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load user's issues
  useEffect(() => {
    async function loadMyIssues() {
      try {
        setLoading(true);
        setError("");

        const response = await api.getIssues();

        let issueList = [];

        if (Array.isArray(response)) {
          issueList = response;
        } else if (Array.isArray(response?.issues)) {
          issueList = response.issues;
        } else if (Array.isArray(response?.data)) {
          issueList = response.data;
        } else if (Array.isArray(response?.data?.issues)) {
          issueList = response.data.issues;
        }

        const userId = currentUser?.id ?? currentUser?.ID;

        const myIssues = issueList.filter((issue) => {
          const issueUserId =
            issue.user_id ??
            issue.UserID ??
            issue.userId ??
            issue.user?.id ??
            issue.User?.ID;

          return (
            userId != null &&
            issueUserId != null &&
            Number(issueUserId) === Number(userId)
          );
        });

        setIssues(myIssues);
      } catch (err) {
        console.error("My Issues loading error:", err);
        setError("Could not load your issues. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadMyIssues();
  }, [currentUser]);

  // Format date
  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  }

  // Loading State
  if (loading) {
    return (
      <div className="text-center py-12 text-sm text-zinc-400">
        Loading your issues...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          My Issues
        </h1>

        <p className="text-sm text-zinc-400 mt-2">
          View and manage the issues you have submitted.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Empty State */}
      {!error && issues.length === 0 && (
        <div className="text-center py-12 rounded-2xl bg-zinc-950 border border-zinc-800">
          <FileQuestion className="w-12 h-12 mx-auto text-zinc-600 mb-3" />

          <h2 className="text-lg font-semibold text-white">
            No Issues Found
          </h2>

          <p className="text-sm text-zinc-400 mt-2">
            You have not submitted any issues yet.
          </p>
        </div>
      )}

      {/* Issue Cards */}
      {issues.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

          {issues.map((issue) => {
            const id = Number(issue.ID ?? issue.id);

            const title =
              issue.issue_title ||
              issue.Issue_Title ||
              "Untitled Issue";

            const status =
              issue.status ||
              issue.Status ||
              "Open";

            const priority =
              issue.priority ||
              issue.Priority ||
              "Normal";

            const category =
              issue.category || "General";

            const createdAt =
              issue.CreatedAt || issue.created_at;

            return (
              <div
                key={id}
                className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-indigo-500 hover:bg-zinc-900 transition group"
              >

                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">

                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                    <FileQuestion className="w-5 h-5 text-indigo-400" />
                  </div>

                  <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400">
                    {status}
                  </span>

                </div>

                {/* Clickable Issue Information */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectIssue(id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectIssue(id);
                    }
                  }}
                  className="cursor-pointer text-left"
                >

                  <h3 className="text-sm font-bold text-white mt-4 line-clamp-2">
                    {title}
                  </h3>

                  <p className="text-xs text-zinc-400 mt-2">
                    {category}
                  </p>

                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-zinc-800">

                    <div className="space-y-1">

                      <p className="text-xs text-zinc-400">
                        Priority: {priority}
                      </p>

                      <p className="text-xs text-zinc-500 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {formatDate(createdAt)}
                      </p>

                    </div>

                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />

                  </div>

                </div>

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export { MyIssuesView };
