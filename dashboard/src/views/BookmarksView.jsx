
import React, { useEffect, useState, useCallback } from "react";
import {
  Bookmark,
  RefreshCw,
  ArrowRight,
  Trash2,
  AlertCircle,
  FolderOpen,
} from "lucide-react";
import { api } from "../api";

export default function BookmarksView({
  currentUser,
  onSelectIssue,
  onBrowseIssues,
}) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingIds, setRemovingIds] = useState([]);

  function getIssue(bookmark) {
    if (!bookmark) return {};

    return (
      bookmark.issue ||
      bookmark.Issue ||
      bookmark.issue_data ||
      bookmark.IssueData ||
      bookmark.issue_details ||
      bookmark.IssueDetails ||
      bookmark
    );
  }

  function getIssueId(bookmark) {
    const issue = getIssue(bookmark);

    const id =
      bookmark?.issue_id ??
      bookmark?.IssueID ??
      bookmark?.issueId ??
      bookmark?.issueID ??
      issue?.ID ??
      issue?.id ??
      issue?.issue_id ??
      issue?.IssueID ??
      bookmark?.ID ??
      bookmark?.id;

    const parsedId = Number(id);

    return Number.isInteger(parsedId) && parsedId > 0
      ? parsedId
      : null;
  }

  function getAllBookmarks(response) {
    let data = response;

    for (let i = 0; i < 3; i++) {
      if (data?.data && !Array.isArray(data.data)) {
        data = data.data;
      } else {
        break;
      }
    }

    if (Array.isArray(data)) {
      return data;
    }

    if (!data || typeof data !== "object") {
      return [];
    }

    const publicBookmarks =
      data.public_bookmarks ||
      data.PublicBookmarks ||
      data.publicBookmarks ||
      [];

    const privateBookmarks =
      data.private_bookmarks ||
      data.PrivateBookmarks ||
      data.privateBookmarks ||
      [];

    const otherBookmarks =
      data.bookmarks ||
      data.Bookmarks ||
      data.items ||
      data.Items ||
      [];

    return [
      ...(Array.isArray(publicBookmarks) ? publicBookmarks : []),
      ...(Array.isArray(privateBookmarks) ? privateBookmarks : []),
      ...(Array.isArray(otherBookmarks) ? otherBookmarks : []),
    ];
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  }

  // Load ALL bookmarks without filtering by owner
  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.getBookmarks();

      console.log("ALL BOOKMARKS RESPONSE:", response);
      console.log("CURRENT USER:", currentUser);

      const allBookmarks = getAllBookmarks(response);

      // Remove duplicate issues
      const uniqueBookmarks = [];
      const seenIds = new Set();

      allBookmarks.forEach((bookmark) => {
        const issueId = getIssueId(bookmark);

        if (issueId === null || seenIds.has(issueId)) {
          return;
        }

        seenIds.add(issueId);
        uniqueBookmarks.push(bookmark);
      });

      setBookmarks(uniqueBookmarks);
    } catch (err) {
      console.error("Bookmark loading error:", err);
      setError(err.message || "Failed to load bookmarks.");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadBookmarks();

    window.addEventListener("bookmarksChanged", loadBookmarks);

    return () => {
      window.removeEventListener("bookmarksChanged", loadBookmarks);
    };
  }, [loadBookmarks]);

  // Remove bookmark
  async function handleRemoveBookmark(issueId) {
    if (issueId == null || removingIds.includes(issueId)) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove this bookmark?"
    );

    if (!confirmed) return;

    setRemovingIds((previous) => [...previous, issueId]);

    try {
      await api.removeBookmark(issueId);

      setBookmarks((previous) =>
        previous.filter(
          (bookmark) => getIssueId(bookmark) !== issueId
        )
      );

      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch (err) {
      console.error("Remove bookmark error:", err);
      setError(err.message || "Failed to remove bookmark.");
    } finally {
      setRemovingIds((previous) =>
        previous.filter((id) => id !== issueId)
      );
    }
  }

  function getPriorityStyle(priority) {
    switch (String(priority).toLowerCase()) {
      case "low":
        return "bg-emerald-500/10 text-emerald-400";
      case "medium":
        return "bg-yellow-500/10 text-yellow-400";
      case "high":
        return "bg-orange-500/10 text-orange-400";
      case "critical":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-zinc-700 text-zinc-300";
    }
  }

  return (
    <div className="w-full space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Bookmark className="w-5 h-5" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Bookmarks
            </h1>

            <p className="text-sm text-zinc-400 mt-1">
              All issues you have bookmarked in one place.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadBookmarks}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white transition disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-sm text-zinc-400 mt-4">
            Loading bookmarks...
          </p>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40">
          <div className="p-4 rounded-full bg-zinc-800 mb-4">
            <FolderOpen className="w-8 h-8 text-zinc-500" />
          </div>

          <h2 className="text-lg font-semibold text-white">
            No bookmarks found
          </h2>

          <p className="text-sm text-zinc-400 mt-2 text-center max-w-sm">
            You have not bookmarked any issues yet.
          </p>

          {onBrowseIssues && (
            <button
              type="button"
              onClick={onBrowseIssues}
              className="mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
            >
              Browse Issues
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {bookmarks.map((bookmark) => {
            const issue = getIssue(bookmark);
            const issueId = getIssueId(bookmark);

            const title =
              issue.issue_title ||
              issue.Issue_Title ||
              issue.title ||
              "Untitled Issue";

            const description =
              issue.detailed_description ||
              issue.Detailed_Description ||
              issue.description ||
              "No description available.";

            const category =
              issue.category ||
              issue.Category ||
              "Uncategorized";

            const priority =
              issue.priority ||
              issue.Priority ||
              "Medium";

            const language =
              issue.primary_language ||
              issue.Primary_Language ||
              "N/A";

            const createdAt =
              issue.CreatedAt ||
              issue.created_at ||
              issue.createdAt;

            return (
              <div
                key={issueId}
                role="button"
                tabIndex={0}
                onClick={() => onSelectIssue?.(issueId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectIssue?.(issueId);
                  }
                }}
                className="group min-w-0 p-4 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-indigo-500 hover:bg-zinc-900 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 cursor-pointer"
              >
                {/* Card Top */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-zinc-500 font-mono">
                    #{issueId}
                  </span>

                  <span className="px-2 py-1 rounded-full text-[10px] uppercase bg-indigo-500/10 text-indigo-400">
                    BOOKMARKED
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-base font-bold text-white line-clamp-1 group-hover:text-indigo-400 transition">
                  {title}
                </h2>

                {/* Description */}
                <p className="text-xs text-zinc-400 mt-2 leading-5 line-clamp-2 min-h-[40px]">
                  {description}
                </p>

                {/* Category and Priority */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[11px]">
                    {category}
                  </span>

                  <span className={`px-2.5 py-1 rounded-full text-[11px] ${getPriorityStyle(priority)}`}>
                    {priority}
                  </span>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-zinc-800">
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-300 truncate">
                      {language}
                    </p>

                    <p className="text-[10px] text-zinc-500 mt-1">
                      {formatDate(createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      title="View Issue"
                      className="p-2 rounded-lg bg-indigo-600 text-white"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>

                    <button
                      type="button"
                      title="Remove Bookmark"
                      disabled={removingIds.includes(issueId)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveBookmark(issueId);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition disabled:opacity-50"
                    >
                      {removingIds.includes(issueId) ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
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

export { BookmarksView };
