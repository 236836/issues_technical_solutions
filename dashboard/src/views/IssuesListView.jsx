
import React, { useState, useEffect } from "react";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load issues and bookmarks
  async function loadData() {
    setLoading(true);
    setError("");

    // First load issues
    try {
      const response = await api.getIssues();

      let issueList = [];

      if (Array.isArray(response)) {
        issueList = response;
      } else if (Array.isArray(response.issues)) {
        issueList = response.issues;
      } else if (Array.isArray(response.data)) {
        issueList = response.data;
      }

      console.log("Issues received:", issueList);

      const formattedIssues = issueList.map((item) => ({
        id: item.ID || item.id,
        title: item.issue_title || item.title || "",
        category: item.category || "General",
        priority: item.priority || "Medium",
        status: item.status || "Open",
        votes: item.votes || 0,
        answers: item.answers || 0,
        createdAt: item.CreatedAt || item.created_at || "",
        description:
          item.detailed_description || item.description || "",
      }));

      setIssues(formattedIssues);

    } catch (err) {
      console.error("Issue loading error:", err);
      setError(err.message || "Failed to load issues");
      setIssues([]);
    }

    // Load bookmarks separately
    try {
      const bookmarkResponse = await api.getBookmarks();

      const bookmarks = Array.isArray(bookmarkResponse.bookmarks)
        ? bookmarkResponse.bookmarks
        : [];

      setBookmarkedIds(
        bookmarks.map((item) => Number(item.issue_id))
      );

    } catch (bookmarkError) {
      console.error("Bookmark loading error:", bookmarkError);
      setBookmarkedIds([]);
    }

    setLoading(false);
  }

  // Load data when page opens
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
  }, [initialCategory]);

  // Add or remove bookmark
  async function handleToggleBookmark(e, issue) {
    e.stopPropagation();

    const issueId = Number(issue.id);

    try {
      const alreadyBookmarked = bookmarkedIds.includes(issueId);

      if (alreadyBookmarked) {
        await api.removeBookmark(issueId);

        setBookmarkedIds((previous) =>
          previous.filter((id) => id !== issueId)
        );
      } else {
        await api.addBookmark(issueId);

        setBookmarkedIds((previous) => [
          ...previous,
          issueId,
        ]);
      }

      window.dispatchEvent(new Event("bookmarksChanged"));

    } catch (err) {
      console.error("Bookmark error:", err);
      alert(err.message || "Failed to update bookmark");
    }
  }

  // Search and filter issues
  const filteredIssues = issues.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" ||
      item.category === selectedCategory;

    const matchesPriority =
      selectedPriority === "all" ||
      item.priority.toLowerCase() === selectedPriority.toLowerCase();

    const query = searchTerm.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return (
      matchesCategory &&
      matchesPriority &&
      matchesSearch
    );
  });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            All Issues
          </h1>

          <p className="text-slate-400 text-sm mt-1">
            Showing {filteredIssues.length} developer issues across active services.
          </p>
        </div>

        <button
          onClick={onOpenNewIssue}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all self-start sm:self-auto"
        >
          <span>+</span>
          <span>New Issue</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4 flex flex-col md:flex-row gap-3">

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by keywords or error message..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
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
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
          <option value="urgent">Urgent</option>
        </select>

      </div>

      {/* Issues List */}
      {loading ? (
        <div className="text-center text-slate-400 p-10">
          Loading issues...
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={loadData}
            className="mt-3 text-sm text-white bg-blue-600 px-4 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-12 text-center text-slate-400">
          <p className="text-lg font-semibold text-white">
            No issues found
          </p>

          <p className="text-sm mt-1">
            Try adjusting your search filters or add a new issue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">

          {filteredIssues.map((issue) => {
            const isBookmarked = bookmarkedIds.includes(
              Number(issue.id)
            );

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
                className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 rounded-xl p-4 sm:p-5 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >

                <div className="space-y-1.5 flex-1 min-w-0">

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">
                      #{issue.id}
                    </span>

                    <h2 className="text-base font-semibold text-white hover:text-blue-400 transition-colors line-clamp-1">
                      {issue.title}
                    </h2>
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

                    <span>
                      Priority: {issue.priority}
                    </span>
                  </div>

                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">

                  <span
                    className={`text-xs px-2.5 py-1 rounded-full border font-medium ${badgeColor}`}
                  >
                    {issue.status}
                  </span>

                  <button
                    onClick={(e) => handleToggleBookmark(e, issue)}
                    title={
                      isBookmarked
                        ? "Remove Bookmark"
                        : "Bookmark this issue"
                    }
                    className={`p-2 rounded-lg text-sm border transition-colors ${
                      isBookmarked
                        ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                        : "text-slate-400 hover:text-amber-400 bg-slate-700/40 border-slate-700"
                    }`}
                  >
                    ⭐
                  </button>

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
