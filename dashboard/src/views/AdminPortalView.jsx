
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Layers,
  Shield,
  RefreshCw,
  UserRound,
  Mail,
  CalendarDays,
  Code2,
  Database,
  Globe,
  AlertCircle,
  FolderPlus,
  Tag,
  Search,
  X,
  ArrowUpDown,
} from "lucide-react";
import { api } from "../api";

/* -------------------- Helper Functions -------------------- */

const getList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.tags)) return data.tags;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.issues)) return data.issues;
  return [];
};

const getErrorMessage = (error) => {
  return (
    error?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    "Something went wrong."
  );
};

/* -------------------- Metric Card -------------------- */

const MetricCard = ({ title, value, icon: Icon, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full cursor-pointer rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-left transition hover:border-slate-600 hover:bg-slate-900/70 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
  >
    <div className="flex items-center justify-between">
      <p className="text-xs text-slate-400">{title}</p>
      <Icon className={`h-5 w-5 ${color}`} />
    </div>

    <p className="mt-3 text-2xl font-bold text-white">
      {Number(value || 0).toLocaleString()}
    </p>
  </button>
);

/* -------------------- Admin Portal -------------------- */

export const AdminPortalView = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState("developers");

  const [users, setUsers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedCard, setSelectedCard] = useState("developers");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [stats, setStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newCategory, setNewCategory] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [newTag, setNewTag] = useState("");

  // Developer search and sorting
  const [developerSearch, setDeveloperSearch] = useState("");
  const [developerSort, setDeveloperSort] = useState("newest");

  // Issue search for Total, Public and Private cards
  const [issueSearch, setIssueSearch] = useState("");

  /* -------------------- Developer Filtering -------------------- */

  const filteredDevelopers = useMemo(() => {
    const search = developerSearch.trim().toLowerCase();

    let filtered = users.filter((user) => {
      const searchableText = [
        user.name,
        user.username,
        user.email,
        user.role,
        user.account_type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });

    filtered.sort((a, b) => {
      const nameA = (a.name || a.username || "").toLowerCase();
      const nameB = (b.name || b.username || "").toLowerCase();

      const dateA = new Date(
        a.createdAt || a.CreatedAt || 0
      ).getTime();

      const dateB = new Date(
        b.createdAt || b.CreatedAt || 0
      ).getTime();

      switch (developerSort) {
        case "oldest":
          return dateA - dateB;

        case "name-asc":
          return nameA.localeCompare(nameB);

        case "name-desc":
          return nameB.localeCompare(nameA);

        case "newest":
        default:
          return dateB - dateA;
      }
    });

    return filtered;
  }, [users, developerSearch, developerSort]);

  /* -------------------- Public / Private Issues -------------------- */

  const isPublicIssue = (issue) => {
    const visibility = String(
      issue.visibility ?? issue.privacy ?? issue.access_type ?? ""
    ).toLowerCase();

    if (visibility === "public") return true;
    if (visibility === "private") return false;
    if (typeof issue.is_public === "boolean") return issue.is_public;
    if (typeof issue.public === "boolean") return issue.public;
    if (typeof issue.isPrivate === "boolean") return !issue.isPrivate;

    return false;
  };

  const publicIssuesList = issues.filter(isPublicIssue);
  const privateIssuesList = issues.filter((issue) => !isPublicIssue(issue));

  /* -------------------- Issue Search Filtering -------------------- */

  const filteredIssues = useMemo(() => {
    const search = issueSearch.trim().toLowerCase();

    const selectedIssues =
      selectedCard === "public"
        ? issues.filter(isPublicIssue)
        : selectedCard === "private"
        ? issues.filter((issue) => !isPublicIssue(issue))
        : issues;

    if (!search) return selectedIssues;

    return selectedIssues.filter((issue) => {
      const searchableText = [
        issue.issue_title,
        issue.title,
        issue.category,
        issue.category_name,
        issue.priority,
        issue.primary_language,
        issue.language,
        issue.framework_stack,
        issue.detailed_description,
        issue.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [issues, issueSearch, selectedCard]);

  const openMetric = (card) => {
    setSelectedCard(card);
    setIssueSearch("");
    setActiveTab("developers");
  };

  /* -------------------- Load Admin Data -------------------- */

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      api.getUsers(),
      api.getCategories(),
      api.getTags(),
      api.getAdminStats(),
      api.getIssues(),
    ]);

    const [
      usersResult,
      categoriesResult,
      tagsResult,
      statsResult,
      issuesResult,
    ] = results;

    const errors = [];

    if (usersResult.status === "fulfilled") {
      setUsers(getList(usersResult.value));
    } else {
      setUsers([]);
      errors.push(`Users: ${getErrorMessage(usersResult.reason)}`);
    }

    if (categoriesResult.status === "fulfilled") {
      setCategories(getList(categoriesResult.value));
    } else {
      setCategories([]);
      errors.push(`Categories: ${getErrorMessage(categoriesResult.reason)}`);
    }

    if (tagsResult.status === "fulfilled") {
      setTags(getList(tagsResult.value));
    } else {
      setTags([]);
      errors.push(`Tags: ${getErrorMessage(tagsResult.reason)}`);
    }

    if (statsResult.status === "fulfilled") {
      setStats(statsResult.value?.data || statsResult.value);
    } else {
      setStats(null);
      errors.push(`Statistics: ${getErrorMessage(statsResult.reason)}`);
    }

    if (issuesResult.status === "fulfilled") {
      setIssues(getList(issuesResult.value));
    } else {
      setIssues([]);
      errors.push(`Issues: ${getErrorMessage(issuesResult.reason)}`);
    }

    setError(errors.join(" | "));
    setLoading(false);
  }, []);

  /* -------------------- Initial Load -------------------- */

  useEffect(() => {
    if (currentUser?.account_type === "admin") {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [currentUser, loadAdminData]);

  /* -------------------- Add Category -------------------- */

  const handleAddCategory = async (event) => {
    event.preventDefault();

    const name = newCategory.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.createCategory({
        name,
        description: categoryDescription.trim(),
        icon: "folder",
      });

      setNewCategory("");
      setCategoryDescription("");
      setSuccess("Category added successfully.");

      window.dispatchEvent(new Event("taxonomy-updated"));

      await loadAdminData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* -------------------- Add Tag -------------------- */

  const handleAddTag = async (event) => {
    event.preventDefault();

    const name = newTag.trim().replace(/^#/, "").toLowerCase();

    if (!name) {
      setError("Please enter a tag name.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.createTag({ name });

      setNewTag("");
      setSuccess("Technology tag added successfully.");

      window.dispatchEvent(new Event("taxonomy-updated"));

      await loadAdminData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* -------------------- Access Protection -------------------- */

  if (currentUser?.account_type !== "admin") {
    return (
      <div className="py-24 text-center">
        <Shield className="mx-auto mb-3 h-12 w-12 text-rose-500" />

        <h2 className="text-lg font-bold text-white">
          Access Restricted
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Administrator access is required.
        </p>
      </div>
    );
  }

  /* -------------------- Navigation Tabs -------------------- */

  const tabs = [
    {
      id: "developers",
      label: "Developers",
      icon: Users,
    },
    {
      id: "taxonomy",
      label: "Categories & Tags",
      icon: Layers,
    },
  ];

  /* -------------------- Main UI -------------------- */

  return (
    <div className="space-y-7 pb-16">

      {/* Header */}

      <div className="rounded-3xl border border-amber-900/50 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Shield className="h-4 w-4" />
              DevResolve Administration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white">
              System Control Center
            </h1>

            <p className="mt-2 text-xs text-slate-400">
              Manage registered developers, categories, and technology tags.
            </p>
          </div>

          <button
            onClick={loadAdminData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Data
          </button>
        </div>

        {/* Statistics */}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Registered Developers"
            value={stats?.totalUsers}
            icon={Users}
            color="text-amber-400"
            onClick={() => openMetric("developers")}
          />

          <MetricCard
            title="Total Issues"
            value={stats?.totalIssues}
            icon={AlertCircle}
            color="text-indigo-400"
            onClick={() => openMetric("total")}
          />

          <MetricCard
            title="Public Issues"
            value={stats?.publicIssues}
            icon={Globe}
            color="text-emerald-400"
            onClick={() => openMetric("public")}
          />

          <MetricCard
            title="Private Issues"
            value={stats?.privateIssues}
            icon={Database}
            color="text-sky-400"
            onClick={() => openMetric("private")}
          />
        </div>
      </div>

      {/* Error Message */}

      {error && (
        <div className="rounded-xl border border-rose-800/60 bg-rose-950/40 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Success Message */}

      {success && (
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 p-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {/* Tabs */}

      <div className="flex gap-5 overflow-x-auto border-b border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition ${
                selected
                  ? "border-amber-500 text-amber-300"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading */}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-400">
          <RefreshCw className="h-5 w-5 animate-spin" />
          Loading admin data...
        </div>
      ) : (
        <>

          {/* ================= DEVELOPERS ================= */}

          {activeTab === "developers" && selectedCard === "developers" && (
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

              {/* Developer Heading */}

              <div className="border-b border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Registered Developers
                    </h2>

                    <p className="mt-1 text-[11px] text-slate-500">
                      Search and organize registered accounts
                    </p>
                  </div>

                  <span className="font-mono text-xs text-slate-400">
                    {filteredDevelopers.length} of {users.length} accounts
                  </span>
                </div>

                {/* Search and Sort */}

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">

                  {/* Search */}

                  <div className="relative sm:col-span-2">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <input
                      type="text"
                      value={developerSearch}
                      onChange={(event) =>
                        setDeveloperSearch(event.target.value)
                      }
                      placeholder="Search by name, username, email, or role..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-10 pr-10 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500"
                    />

                    {developerSearch && (
                      <button
                        type="button"
                        onClick={() => setDeveloperSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                        title="Clear search"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Sorting */}

                  <div className="relative">
                    <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <select
                      value={developerSort}
                      onChange={(event) =>
                        setDeveloperSort(event.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-slate-700 bg-slate-900 py-3 pl-10 pr-3 text-xs text-white outline-none transition focus:border-amber-500"
                    >
                      <option value="newest">Newer User</option>
                      <option value="oldest">Older User</option>
                      <option value="name-asc">Name (A - Z)</option>
                      <option value="name-desc">Name (Z - A)</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Developer List */}

              {users.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No registered developers found.
                </p>
              ) : filteredDevelopers.length === 0 ? (
                <div className="p-10 text-center">
                  <Search className="mx-auto mb-3 h-8 w-8 text-slate-600" />

                  <p className="text-sm font-semibold text-slate-300">
                    No developers found
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Try another name, username, email, or role.
                  </p>

                  <button
                    onClick={() => setDeveloperSearch("")}
                    className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-amber-400 transition hover:bg-slate-800"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-800">

                  {filteredDevelopers.map((user) => (
                    <div
                      key={user.id}
                      className="flex flex-col justify-between gap-4 p-4 transition hover:bg-slate-800/30 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-amber-400">
                          <UserRound className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-white">
                              {user.name || "Unnamed developer"}
                            </h3>

                            <span
                              className={`rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase ${
                                user.account_type === "admin"
                                  ? "border-amber-700/60 bg-amber-950/50 text-amber-300"
                                  : "border-slate-700 bg-slate-800 text-slate-300"
                              }`}
                            >
                              {user.account_type || "user"}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            @{user.username || "no-username"}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">

                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {user.email || "No email"}
                            </span>

                            <span className="flex items-center gap-1">
                              <Code2 className="h-3 w-3" />
                              {user.role || "Developer"}
                            </span>

                            <span className="flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" />
                              {user.createdAt || user.CreatedAt
                                ? new Date(
                                    user.createdAt || user.CreatedAt
                                  ).toLocaleDateString()
                                : "Date unavailable"}
                            </span>

                          </div>

                          {user.bio && (
                            <p className="mt-2 max-w-2xl text-xs text-slate-400">
                              {user.bio}
                            </p>
                          )}

                        </div>
                      </div>

                      <div className="shrink-0 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-center">
                        <p className="text-[10px] uppercase text-slate-500">
                          Reputation
                        </p>

                        <p className="mt-1 font-mono text-sm font-bold text-amber-400">
                          {user.reputation ?? 0}
                        </p>
                      </div>

                    </div>
                  ))}

                </div>
              )}
            </section>
          )}

          {/* ================= SELECTED ISSUE CARD ================= */}

          {activeTab === "developers" && selectedCard !== "developers" && (
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
              <div className="border-b border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      {selectedCard === "total"
                        ? "All Issues"
                        : selectedCard === "public"
                        ? "Public Issues"
                        : "Private Issues"}
                    </h2>

                    <p className="mt-1 text-[11px] text-slate-500">
                      Issues matching the selected dashboard card
                    </p>
                  </div>

                  <span className="font-mono text-xs text-slate-400">
                    {filteredIssues.length} of {(selectedCard === "public"
                      ? publicIssuesList
                      : selectedCard === "private"
                      ? privateIssuesList
                      : issues
                    ).length} issues
                  </span>
                </div>

                {/* Issue Search - works for all three issue cards */}

                <div className="relative mt-4">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                  <input
                    type="text"
                    value={issueSearch}
                    onChange={(event) => setIssueSearch(event.target.value)}
                    placeholder="Search by issue title, category, priority, or language..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-10 pr-10 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500"
                  />

                  {issueSearch && (
                    <button
                      type="button"
                      onClick={() => setIssueSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                      title="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const visibleIssues = filteredIssues;

                if (visibleIssues.length === 0) {
                  return (
                    <div className="p-10 text-center">
                      <Search className="mx-auto mb-3 h-8 w-8 text-slate-600" />

                      <p className="text-sm font-semibold text-slate-300">
                        {issueSearch
                          ? "No matching issues found"
                          : "No issues found"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {issueSearch
                          ? "Try another title, category, priority, or language."
                          : "There are no issues in this section yet."}
                      </p>

                      {issueSearch && (
                        <button
                          onClick={() => setIssueSearch("")}
                          className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-amber-400 transition hover:bg-slate-800"
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="divide-y divide-slate-800">
                    {visibleIssues.map((issue, index) => (
                      <div
                        key={issue.id ?? index}
                        className="flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-800/30 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-white">
                            {issue.issue_title || issue.title || "Untitled issue"}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span>
                              Category: {issue.category || issue.category_name || "Not specified"}
                            </span>

                            <span>
                              Priority: {issue.priority || "Not specified"}
                            </span>

                            <span>
                              Language: {issue.primary_language || issue.language || "Not specified"}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-bold uppercase ${
                            isPublicIssue(issue)
                              ? "border-emerald-700/60 bg-emerald-950/40 text-emerald-300"
                              : "border-sky-700/60 bg-sky-950/40 text-sky-300"
                          }`}
                        >
                          {isPublicIssue(issue) ? "Public" : "Private"}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </section>
          )}

          {/* ================= CATEGORIES & TAGS ================= */}

          {activeTab === "taxonomy" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Categories */}

              <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">

                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-400">
                      <FolderPlus className="h-5 w-5" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Categories
                      </h2>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Manage issue categories
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 font-mono text-xs text-slate-400">
                    {categories.length}
                  </span>
                </div>

                <form onSubmit={handleAddCategory} className="space-y-3">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    placeholder="Category name..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500"
                  />

                  <textarea
                    value={categoryDescription}
                    onChange={(event) =>
                      setCategoryDescription(event.target.value)
                    }
                    placeholder="Category description..."
                    rows={3}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500"
                  />

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
                  >
                    <FolderPlus className="h-4 w-4" />
                    {saving ? "Adding..." : "Add Category"}
                  </button>
                </form>

                <div className="space-y-2">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {category.name}
                        </p>

                        {category.description && (
                          <p className="mt-1 text-[10px] text-slate-500">
                            {category.description}
                          </p>
                        )}
                      </div>

                      {category.usageCount !== undefined && (
                        <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-500">
                          {category.usageCount}
                        </span>
                      )}
                    </div>
                  ))}

                  {categories.length === 0 && (
                    <p className="w-full py-5 text-center text-xs text-slate-500">
                      No categories found.
                    </p>
                  )}
                </div>
              </section>

              {/* Technology Tags */}

              <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">

                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
                      <Tag className="h-5 w-5" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Technology Tags
                      </h2>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Manage technology tags
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 font-mono text-xs text-slate-400">
                    {tags.length}
                  </span>
                </div>

                <form onSubmit={handleAddTag} className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(event) => setNewTag(event.target.value)}
                    placeholder="e.g. react, golang, postgres..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500"
                  />

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <Tag className="h-4 w-4" />
                  </button>
                </form>

                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <div
                      key={tag.id}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                    >
                      <span className="text-xs font-medium text-slate-300">
                        #{tag.name}
                      </span>

                      {tag.usageCount !== undefined && (
                        <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-500">
                          {tag.usageCount}
                        </span>
                      )}
                    </div>
                  ))}

                  {tags.length === 0 && (
                    <p className="w-full py-5 text-center text-xs text-slate-500">
                      No technology tags found.
                    </p>
                  )}
                </div>
              </section>

            </div>
          )}

        </>
      )}

    </div>
  );
};

export default AdminPortalView;
