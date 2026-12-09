<<<<<<< HEAD

import React, { useState, useEffect } from "react";
import { api } from "../api";

export default function BookmarksView({ onSelectIssue, onBrowseIssues }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookmarks() {
    try {
      setError("");

      // Get bookmarks from PostgreSQL through backend
      const response = await api.getBookmarks();

      const savedBookmarks = Array.isArray(response.bookmarks)
        ? response.bookmarks
        : [];

      // Get all issues to display their details
      const issuesResponse = await api.getIssues();

      let issues = [];

      if (Array.isArray(issuesResponse)) {
        issues = issuesResponse;
      } else if (Array.isArray(issuesResponse.issues)) {
        issues = issuesResponse.issues;
      } else if (Array.isArray(issuesResponse.data)) {
        issues = issuesResponse.data;
      }

      // Match bookmarked issue IDs with actual issue details
      const bookmarkedIssues = savedBookmarks
        .map((bookmark) => {
          const issue = issues.find(
            (item) =>
              Number(item.ID || item.id) === Number(bookmark.issue_id)
          );

          if (!issue) return null;

          return {
            id: Number(issue.ID || issue.id),
            title: issue.issue_title || issue.title || "",
            description:
              issue.detailed_description || issue.description || "",
            category: issue.category || "General",
            priority: issue.priority || "Medium",
            status: issue.status || "Open",
          };
        })
        .filter((issue) => issue !== null);

      setBookmarks(bookmarkedIssues);
    } catch (err) {
      console.error("Bookmark loading error:", err);
      setError(err.message || "Failed to load bookmarks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookmarks();

    window.addEventListener("bookmarksChanged", loadBookmarks);

    return () => {
      window.removeEventListener("bookmarksChanged", loadBookmarks);
    };
  }, []);

  async function handleRemoveBookmark(e, issueId) {
    e.stopPropagation();

    try {
      await api.removeBookmark(issueId);

      setBookmarks((previous) =>
        previous.filter((issue) => Number(issue.id) !== Number(issueId))
      );

      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch (err) {
      console.error("Remove bookmark error:", err);
      alert(err.message || "Failed to remove bookmark");
    }
  }

  async function handleClearAllBookmarks() {
    try {
      for (const issue of bookmarks) {
        await api.removeBookmark(issue.id);
      }

      setBookmarks([]);
      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch (err) {
      console.error("Clear bookmarks error:", err);
      alert(err.message || "Failed to clear bookmarks");
      loadBookmarks();
    }
  }

  if (loading) {
    return (
      <div className="text-center text-slate-400 p-10">
        Loading bookmarks...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
        <p className="text-red-400">{error}</p>
        <button
          onClick={loadBookmarks}
          className="mt-3 text-sm text-white bg-blue-600 px-4 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Saved Bookmarks</h1>

        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-12 text-center max-w-lg mx-auto">
          <div className="text-4xl mb-3">⭐</div>

          <h2 className="text-lg font-bold text-white">
            No bookmarks saved yet
          </h2>

          <p className="text-slate-400 text-sm mt-2 mb-6">
            Click the star icon on any issue to save it here.
          </p>

          <button
            onClick={onBrowseIssues}
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl"
          >
            Browse All Issues
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Saved Bookmarks
          </h1>

          <p className="text-slate-400 text-sm mt-1">
            You have {bookmarks.length} bookmarked{" "}
            {bookmarks.length === 1 ? "issue" : "issues"}.
          </p>
        </div>

        <button
          onClick={handleClearAllBookmarks}
          className="text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg"
        >
          Clear All Bookmarks
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {bookmarks.map((issue) => {
          let badgeColor =
            "bg-amber-500/10 text-amber-400 border-amber-500/20";

          const status = (issue.status || "Open").toLowerCase();

          if (status === "resolved" || status === "closed") {
            badgeColor =
              "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
          } else if (
            status === "in progress" ||
            status === "in_progress"
          ) {
            badgeColor =
              "bg-purple-500/10 text-purple-400 border-purple-500/20";
          }

          return (
            <div
              key={issue.id}
              onClick={() => onSelectIssue(issue.id)}
              className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-xl p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">
                    #{issue.id}
                  </span>

                  <h3 className="text-base font-semibold text-white">
                    {issue.title}
                  </h3>
                </div>

                {issue.description && (
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {issue.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
                  <span className="bg-slate-700/70 px-2.5 py-0.5 rounded text-slate-300">
                    {issue.category}
                  </span>

                  <span>•</span>

                  <span>Priority: {issue.priority}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full border font-medium ${badgeColor}`}
                >
                  {issue.status}
                </span>

                <button
                  onClick={(e) => handleRemoveBookmark(e, issue.id)}
                  title="Remove from bookmarks"
                  className="p-2 text-amber-400 hover:text-rose-400 bg-slate-700/50 rounded-lg"
                >
                  ⭐
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { BookmarksView };
=======
import React, { useState, useEffect } from "react";
import { api } from "../api";
import { IssueCard } from "../components/IssueCard";
import { Bookmark, BookmarkCheck } from "lucide-react";

export function BookmarksView({ onSelectIssue }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const data = await api.getBookmarks();
      setBookmarks(data || []);
    } catch (err) {
      console.error("Failed to load bookmarks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm transition-colors duration-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <Bookmark className="w-6 h-6 fill-amber-500/20" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                My Bookmarked Technical Solutions
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Fast access to tricky bugs, terminal commands, and verified solutions you've saved.
              </p>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
            {bookmarks.length} {bookmarks.length === 1 ? "Bookmark" : "Bookmarks"}
          </div>
        </div>
      </div>

      {/* Bookmarked Issues List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400 font-mono">
          Loading saved bookmarks...
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <BookmarkCheck className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No Bookmarked Issues Yet
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click the bookmark icon on any issue card to save technical solutions for quick reference later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bookmarks.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onSelect={onSelectIssue}
            />
          ))}
        </div>
      )}
    </div>
  );
}
>>>>>>> origin/main
