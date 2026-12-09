<<<<<<< HEAD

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
=======
import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  Download,
  Filter,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { api } from "../api";
import { IssueCard } from "../components/IssueCard";

export const IssuesListView = ({
  onSelectIssue,
  onOpenNewIssue,
  categories,
  tags: availableTags,
  initialCategory,
  initialTag,
  searchQuery = "",
}) => {
  const [issues, setIssues] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(
    initialCategory || "all",
  );
  const [tagFilter, setTagFilter] = useState(initialTag || "all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [solvedOnly, setSolvedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim(),
        sort: sortBy,
      };
      if (statusFilter !== "all") params.status = statusFilter;
      if (categoryFilter !== "all") params.category = categoryFilter;
      if (tagFilter !== "all") params.tag = tagFilter;
      if (priorityFilter !== "all") params.priority = priorityFilter;
      if (solvedOnly) params.solvedOnly = true;

      const [data, bms] = await Promise.all([
        api.getIssues(params),
        api.getBookmarks(),
      ]);
      setIssues(data);
      setBookmarks(bms);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [
    statusFilter,
    categoryFilter,
    tagFilter,
    priorityFilter,
    solvedOnly,
    sortBy,
    search,
  ]);

  useEffect(() => {
    if (initialCategory) setCategoryFilter(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialTag) setTagFilter(initialTag);
  }, [initialTag]);

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setTagFilter("all");
    setPriorityFilter("all");
    setSolvedOnly(false);
    setSortBy("newest");
  };

  const hasActiveFilters =
    search ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    tagFilter !== "all" ||
    priorityFilter !== "all" ||
    solvedOnly;

  const handleExportCSV = () => {
    window.location.href = "/api/export/issues?format=csv";
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Engineering Issues & Problem Reports</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono font-medium border border-indigo-500/30">
              {issues.length} Issues
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Search bugs, trace errors, and review accepted solutions across all
            languages and frameworks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenNewIssue}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Issue</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-4 shadow-sm">
        {/* Status Tabs */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            {[
              { id: "all", label: "All Issues" },
              { id: "open", label: "Open" },
              { id: "in_discussion", label: "In Discussion" },
              { id: "solved", label: "Solved" },
              { id: "reopened", label: "Reopened" },
              { id: "closed", label: "Closed" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? "bg-indigo-600 text-white font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={solvedOnly}
              onChange={(e) => setSolvedOnly(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-indigo-500"
            />

            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Solved Only
            </span>
          </label>
        </div>

        {/* Dropdowns Row: Category, Tag, Priority, Sort, Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyword..."
              className="w-full pl-9 pr-7 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.issueCount || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Tag Dropdown */}
          <div>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Technology Tags</option>
              {availableTags.map((t) => (
                <option key={t.id} value={t.name}>
                  #{t.name} ({t.usageCount || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Priority Dropdown */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="views">Sort: Most Viewed</option>
              <option value="discussed">Sort: Most Discussed</option>
              <option value="liked">Sort: Most Liked</option>
              <option value="priority">Sort: Highest Priority</option>
              <option value="recently_solved">Sort: Recently Solved</option>
            </select>
          </div>
        </div>

        {/* Reset active filters pill */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              <span>Filters applied</span>
            </span>
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Issues Listing Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">
            Loading issue repository...
          </p>
        </div>
      ) : issues.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
            <Filter className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-white">
              No matching technical issues found
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Try adjusting your search criteria, clearing tag filters, or
              report a new technical problem.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              onClick={onOpenNewIssue}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold cursor-pointer"
            >
              Post This Issue
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              isBookmarked={bookmarks.some((b) => b.issueId === issue.id)}
              onToggleBookmark={async (id) => {
                await api.toggleBookmark(id);
                const updated = await api.getBookmarks();
                setBookmarks(updated);
              }}
              onSelect={onSelectIssue}
              onSelectTag={(t) => setTagFilter(t)}
              onSelectCategory={(c) => setCategoryFilter(c)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
>>>>>>> origin/main
