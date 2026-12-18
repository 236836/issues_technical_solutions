
import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  CalendarDays,
  ArrowRight,
  Search,
} from "lucide-react";
import { api } from "../api";

export function IssuesListView({
  initialCategory,
  onSelectIssue,
  onOpenNewIssue,
}) {
  const [issues, setIssues] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || "all"
  );
  const [selectedPriority, setSelectedPriority] = useState("all");

  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [bookmarkLoading, setBookmarkLoading] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the issue ID from different bookmark response formats
  function getBookmarkIssueId(bookmark) {
    const issue =
      bookmark?.issue ||
      bookmark?.Issue ||
      bookmark?.data?.issue ||
      {};

    const id =
      bookmark?.issue_id ??
      bookmark?.IssueID ??
      bookmark?.issueId ??
      bookmark?.issueID ??
      issue?.ID ??
      issue?.id ??
      bookmark?.ID ??
      bookmark?.id;

    const numberId = Number(id);

    return Number.isInteger(numberId) && numberId > 0
      ? numberId
      : null;
  }

  // Read all bookmark arrays returned by the backend
  function getBookmarkIds(response) {
    const data = response?.data ?? response;

    const publicBookmarks =
      data?.public_bookmarks ||
      data?.PublicBookmarks ||
      [];

    const privateBookmarks =
      data?.private_bookmarks ||
      data?.PrivateBookmarks ||
      [];

    const generalBookmarks =
      data?.bookmarks ||
      data?.Bookmarks ||
      [];

    let allBookmarks = [];

    if (Array.isArray(data)) {
      allBookmarks = data;
    } else {
      if (Array.isArray(publicBookmarks)) {
        allBookmarks = [...allBookmarks, ...publicBookmarks];
      }

      if (Array.isArray(privateBookmarks)) {
        allBookmarks = [...allBookmarks, ...privateBookmarks];
      }

      if (Array.isArray(generalBookmarks)) {
        allBookmarks = [...allBookmarks, ...generalBookmarks];
      }
    }

    return [
      ...new Set(
        allBookmarks
          .map(getBookmarkIssueId)
          .filter((id) => id !== null)
      ),
    ];
  }

  // Load issues and bookmarks
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.getIssues();

      let issueList = [];

      const data = response?.data ?? response;

      if (Array.isArray(data)) {
        issueList = data;
      } else if (Array.isArray(data?.issues)) {
        issueList = data.issues;
      } else if (Array.isArray(data?.Issues)) {
        issueList = data.Issues;
      }

      const formattedIssues = issueList
        .map((item) => ({
          id: Number(item.ID ?? item.id),
          title:
            item.issue_title ||
            item.Issue_Title ||
            item.title ||
            "Untitled Issue",
          category:
            item.category ||
            item.Category ||
            "General",
          priority:
            item.priority ||
            item.Priority ||
            "Medium",
          status:
            item.status ||
            item.Status ||
            "Open",
          language:
            item.primary_language ||
            item.Primary_Language ||
            item.primaryLanguage ||
            "",
          framework:
            item.framework_stack ||
            item.Framework_Stack ||
            item.frameworkStack ||
            "",
          createdAt:
            item.CreatedAt ||
            item.created_at ||
            item.createdAt ||
            "",
          description:
            item.detailed_description ||
            item.Detailed_Description ||
            item.description ||
            "",
        }))
        .filter(
          (item) =>
            Number.isInteger(item.id) && item.id > 0
        );

      setIssues(formattedIssues);
    } catch (err) {
      console.error("Issue loading error:", err);
      setError(err.message || "Failed to load issues");
      setIssues([]);
    }

    // Load saved bookmarks separately
    try {
      const bookmarkResponse = await api.getBookmarks();

      const ids = getBookmarkIds(bookmarkResponse);

      console.log("Loaded bookmarked issue IDs:", ids);

      setBookmarkedIds(ids);
    } catch (bookmarkError) {
      console.error("Bookmark loading error:", bookmarkError);
      setBookmarkedIds([]);
    }

    setLoading(false);
  }, []);

  // Initial loading and bookmark synchronization
  useEffect(() => {
    loadData();

    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }

    window.addEventListener("issuesChanged", loadData);
    window.addEventListener("bookmarksChanged", loadData);

    return () => {
      window.removeEventListener("issuesChanged", loadData);
      window.removeEventListener("bookmarksChanged", loadData);
    };
  }, [initialCategory, loadData]);

  // Bookmark or remove bookmark
  async function handleToggleBookmark(e, issue) {
    e.stopPropagation();

    const issueId = Number(issue.id);

    if (!Number.isInteger(issueId) || issueId <= 0) {
      alert("Invalid issue ID.");
      return;
    }

    if (bookmarkLoading.includes(issueId)) {
      return;
    }

    setBookmarkLoading((previous) => [
      ...previous,
      issueId,
    ]);

    const alreadyBookmarked =
      bookmarkedIds.includes(issueId);

    try {
      if (alreadyBookmarked) {
        await api.removeBookmark(issueId);

        setBookmarkedIds((previous) =>
          previous.filter((id) => id !== issueId)
        );
      } else {
        await api.addBookmark(issueId);

        setBookmarkedIds((previous) =>
          previous.includes(issueId)
            ? previous
            : [...previous, issueId]
        );
      }

      // Update other bookmark pages
      window.dispatchEvent(
        new Event("bookmarksChanged")
      );
    } catch (err) {
      console.error("Bookmark error:", err);

      alert(
        err.message || "Failed to update bookmark."
      );

      // Reload actual saved state if request fails
      try {
        const response = await api.getBookmarks();
        setBookmarkedIds(getBookmarkIds(response));
      } catch (refreshError) {
        console.error(
          "Could not refresh bookmarks:",
          refreshError
        );
      }
    } finally {
      setBookmarkLoading((previous) =>
        previous.filter((id) => id !== issueId)
      );
    }
  }

  // Format date
  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  }

  // Priority styles
  function getPriorityStyle(priority) {
    switch (String(priority).toLowerCase()) {
      case "critical":
        return "bg-red-500/10 text-red-400 border-red-500/30";
      case "high":
        return "bg-orange-500/10 text-orange-400 border-orange-500/30";
      case "medium":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "low":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";
    }
  }

  // Status styles
  function getStatusStyle(status) {
    const value = String(status).toLowerCase();

    if (
      value === "resolved" ||
      value === "solved" ||
      value === "closed"
    ) {
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    }

    if (
      value === "in progress" ||
      value === "in_progress"
    ) {
      return "bg-purple-500/10 text-purple-400 border-purple-500/30";
    }

    return "bg-blue-500/10 text-blue-400 border-blue-500/30";
  }

  // Search and filters
  const filteredIssues = issues.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" ||
      item.category === selectedCategory;

    const matchesPriority =
      selectedPriority === "all" ||
      String(item.priority).toLowerCase() ===
        selectedPriority.toLowerCase();

    const query = searchTerm.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.language.toLowerCase().includes(query) ||
      item.framework.toLowerCase().includes(query);

    return (
      matchesCategory &&
      matchesPriority &&
      matchesSearch
    );
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            All Issues
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Showing {filteredIssues.length} developer issues.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewIssue}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
        >
          <span>+</span>
          New Issue
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">

        <div className="relative md:col-span-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search issues..."
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) =>
            setSelectedCategory(e.target.value)
          }
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Categories</option>
          <option value="Frontend Architecture">Frontend Architecture</option>
          <option value="Backend & APIs">Backend & APIs</option>
          <option value="Database & Storage">Database & Storage</option>
          <option value="DevOps & Infrastructure">DevOps & Infrastructure</option>
          <option value="Backend">Backend</option>
          <option value="Database">Database</option>
        </select>

        <select
          value={selectedPriority}
          onChange={(e) =>
            setSelectedPriority(e.target.value)
          }
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Issues Cards */}
      {loading ? (
        <div className="text-center text-slate-400 p-10">
          Loading issues...
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
          <p className="text-red-400">{error}</p>

          <button
            type="button"
            onClick={loadData}
            className="mt-3 text-sm text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-500"
          >
            Try Again
          </button>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-lg font-semibold text-white">
            No issues found
          </p>

          <p className="text-sm text-slate-400 mt-1">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

          {filteredIssues.map((issue) => {
            const isBookmarked =
              bookmarkedIds.includes(issue.id);

            const isBookmarkLoading =
              bookmarkLoading.includes(issue.id);

            return (
              <div
                key={issue.id}
                role="button"
                tabIndex={0}
                onClick={() =>
                  onSelectIssue?.(issue.id)
                }
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" ||
                    e.key === " "
                  ) {
                    e.preventDefault();
                    onSelectIssue?.(issue.id);
                  }
                }}
                className="group text-left p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-indigo-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 cursor-pointer flex flex-col min-h-[250px]"
              >

                {/* Card Top */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-500">
                    ISSUE #{issue.id}
                  </span>

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    disabled={isBookmarkLoading}
                    onClick={(e) =>
                      handleToggleBookmark(e, issue)
                    }
                    title={
                      isBookmarked
                        ? "Remove Bookmark"
                        : "Bookmark Issue"
                    }
                    aria-label={
                      isBookmarked
                        ? "Remove Bookmark"
                        : "Bookmark Issue"
                    }
                    aria-pressed={isBookmarked}
                    className={`p-2 rounded-lg transition disabled:opacity-50 ${
                      isBookmarked
                        ? "bg-yellow-400/10"
                        : "hover:bg-slate-700"
                    }`}
                  >
                    <Star
                      className={`w-5 h-5 transition ${
                        isBookmarked
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-slate-400 hover:text-yellow-400"
                      }`}
                    />
                  </button>
                </div>

                {/* Issue Title */}
                <h2 className="text-base font-bold text-white mt-3 line-clamp-2 group-hover:text-indigo-400 transition-colors">
                  {issue.title}
                </h2>

                {/* Description */}
                <p className="text-xs text-slate-400 mt-2 line-clamp-3">
                  {issue.description ||
                    "No description provided."}
                </p>

                {/* Category */}
                <div className="mt-4">
                  <span className="inline-block text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                    {issue.category}
                  </span>
                </div>

                {/* Language / Framework */}
                {(issue.language || issue.framework) && (
                  <p className="text-xs text-slate-400 mt-3">
                    {issue.language}
                    {issue.language && issue.framework
                      ? " • "
                      : ""}
                    {issue.framework}
                  </p>
                )}

                {/* Card Footer */}
                <div className="mt-auto pt-4">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border ${getPriorityStyle(
                        issue.priority
                      )}`}
                    >
                      {issue.priority}
                    </span>

                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border ${getStatusStyle(
                        issue.status
                      )}`}
                    >
                      {issue.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {formatDate(issue.createdAt)}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-indigo-400 group-hover:translate-x-1 transition-transform">
                      View Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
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

export default IssuesListView;
