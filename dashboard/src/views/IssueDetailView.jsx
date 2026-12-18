
import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  MessageSquare,
  Send,
  Terminal,
  Code,
  Copy,
  Check,
  Clock,
  Layers,
  Bookmark,
  BookmarkCheck,
  Pencil,
  Trash2,
  X,
  Save,
  AlertTriangle,
} from "lucide-react";
import { api } from "../api";

// Get bookmark ID from different possible API response formats
function getBookmarkIssueId(bookmark) {
  const bookmarkedIssue =
    bookmark?.issue || bookmark?.Issue || bookmark;

  const id =
    bookmark?.issue_id ??
    bookmark?.IssueID ??
    bookmark?.issueId ??
    bookmarkedIssue?.ID ??
    bookmarkedIssue?.id;

  return id == null ? null : Number(id);
}

// Extract bookmarks from API response
function getAllBookmarks(response) {
  const data = response?.data ?? response;

  if (Array.isArray(data)) {
    return data;
  }

  return [
    ...(data?.public_bookmarks || data?.PublicBookmarks || []),
    ...(data?.private_bookmarks || data?.PrivateBookmarks || []),
    ...(data?.bookmarks || data?.Bookmarks || []),
  ];
}

export default function IssueDetailView({
  issueId,
  currentUser,
  onBack,
}) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  // Edit and delete states
  const [isEditing, setIsEditing] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editError, setEditError] = useState("");

  const [editData, setEditData] = useState({
    issue_title: "",
    category: "",
    priority: "Medium",
    primary_language: "",
    framework_stack: "",
    technology_tags: "",
    detailed_description: "",
    operating_system: "",
    language_version: "",
    database_cache: "",
    framework_version: "",
    other_runtimes_tools: "",
    error_message: "",
    stack_trace: "",
    expected_behavior: "",
    actual_behavior: "",
    steps_to_reproduce: "",
    visibility: "public",
  });

  // Get a value from lowercase JSON or Go field names
  function getValue(object, lowerName, upperName, fallback = "") {
    return object?.[lowerName] ?? object?.[upperName] ?? fallback;
  }

  // Get developer name
  function getUserName(user) {
    const profile = user?.user || user?.User || user;

    return (
      profile?.name ||
      profile?.full_name ||
      profile?.fullName ||
      profile?.username ||
      profile?.Name ||
      profile?.Username ||
      "Developer"
    );
  }

  // Get developer profile image
  function getUserImage(user) {
    const profile = user?.user || user?.User || user;

    return (
      profile?.profile_image ||
      profile?.profileImage ||
      profile?.profile_picture ||
      profile?.profilePicture ||
      profile?.profile_image_url ||
      profile?.avatar_url ||
      profile?.avatarUrl ||
      profile?.avatar ||
      profile?.image ||
      profile?.photo ||
      ""
    );
  }

  // Load selected issue
  useEffect(() => {
    let cancelled = false;

    async function loadIssue() {
      setLoading(true);
      setError("");
      setIssue(null);
      setIsBookmarked(false);
      setActionMessage("");
      setIsEditing(false);

      try {
        if (!issueId || !Number.isInteger(Number(issueId))) {
          throw new Error("Invalid issue ID.");
        }

        const response = await api.getIssues();
        const data = response?.data ?? response;

        let issueList = [];

        if (Array.isArray(data)) {
          issueList = data;
        } else if (Array.isArray(data?.issues)) {
          issueList = data.issues;
        } else if (Array.isArray(data?.data)) {
          issueList = data.data;
        }

        const selectedIssue = issueList.find(
          (item) => Number(item.ID ?? item.id) === Number(issueId)
        );

        console.log("SELECTED ISSUE DATA:", selectedIssue);
        console.log("CURRENT USER DATA:", currentUser);

        if (!selectedIssue) {
          throw new Error("The selected issue was not found.");
        }

        if (!cancelled) {
          setIssue(selectedIssue);
        }
      } catch (err) {
        console.error("Issue loading error:", err);

        if (!cancelled) {
          setError(err.message || "Failed to load issue details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadIssue();

    return () => {
      cancelled = true;
    };
  }, [issueId]);

  // Load bookmark status
  async function refreshBookmarkStatus() {
    if (!issue) return;

    try {
      const response = await api.getBookmarks();
      const allBookmarks = getAllBookmarks(response);

      const found = allBookmarks.some(
        (bookmark) =>
          getBookmarkIssueId(bookmark) === Number(issueId)
      );

      setIsBookmarked(found);
    } catch (err) {
      console.error("Bookmark loading error:", err);
    }
  }

  useEffect(() => {
    if (!issue) return;

    let cancelled = false;

    async function loadBookmarkStatus() {
      try {
        const response = await api.getBookmarks();
        const allBookmarks = getAllBookmarks(response);

        const found = allBookmarks.some(
          (bookmark) =>
            getBookmarkIssueId(bookmark) === Number(issueId)
        );

        if (!cancelled) {
          setIsBookmarked(found);
        }
      } catch (err) {
        console.error("Bookmark loading error:", err);
      }
    }

    loadBookmarkStatus();

    return () => {
      cancelled = true;
    };
  }, [issue, issueId]);

  // Listen for bookmark changes from other pages
  useEffect(() => {
    function handleBookmarksChanged() {
      refreshBookmarkStatus();
    }

    window.addEventListener(
      "bookmarksChanged",
      handleBookmarksChanged
    );

    return () => {
      window.removeEventListener(
        "bookmarksChanged",
        handleBookmarksChanged
      );
    };
  }, [issue, issueId]);

  // Load comments
  useEffect(() => {
    if (!issueId) return;

    try {
      const savedComments = localStorage.getItem(
        "comments_" + issueId
      );

      const parsedComments = savedComments
        ? JSON.parse(savedComments)
        : [];

      setComments(
        Array.isArray(parsedComments) ? parsedComments : []
      );
    } catch {
      setComments([]);
    }

    setNewComment("");
  }, [issueId]);

  // Check issue owner
  const loggedInUserId =
    currentUser?.id ??
    currentUser?.ID ??
    currentUser?.user_id ??
    currentUser?.userId ??
    currentUser?.user?.id ??
    currentUser?.User?.ID;

  const issueOwnerId =
    issue?.user_id ??
    issue?.UserID ??
    issue?.userId;

  const isOwner =
    loggedInUserId != null &&
    issueOwnerId != null &&
    Number(loggedInUserId) === Number(issueOwnerId);

  const visibility = String(
    issue?.visibility ?? issue?.Visibility ?? "public"
  ).toLowerCase();

  // Get code snippets
  const snippets = Array.isArray(
    issue?.code_snippets ?? issue?.Code_Snippets
  )
    ? issue.code_snippets ?? issue.Code_Snippets
    : [];

  // Prepare complete issue data for backend
  function makeIssuePayload(source, newVisibility) {
    return {
      user_id: source.user_id ?? source.UserID ?? loggedInUserId,

      visibility:
        newVisibility ??
        source.visibility ??
        source.Visibility ??
        "public",

      issue_title: getValue(source, "issue_title", "Issue_Title"),
      category: getValue(source, "category", "Category"),
      priority: getValue(source, "priority", "Priority", "Medium"),

      primary_language: getValue(
        source,
        "primary_language",
        "Primary_Language"
      ),

      framework_stack: getValue(
        source,
        "framework_stack",
        "Framework_Stack"
      ),

      technology_tags: getValue(
        source,
        "technology_tags",
        "Technology_Tags"
      ),

      detailed_description: getValue(
        source,
        "detailed_description",
        "Detailed_Description"
      ),

      operating_system: getValue(
        source,
        "operating_system",
        "Operating_System"
      ),

      language_version: getValue(
        source,
        "language_version",
        "Language_Version"
      ),

      database_cache: getValue(
        source,
        "database_cache",
        "Database_Cache"
      ),

      framework_version: getValue(
        source,
        "framework_version",
        "Framework_Version"
      ),

      other_runtimes_tools: getValue(
        source,
        "other_runtimes_tools",
        "Other_Runtimes_Tools"
      ),

      error_message: getValue(
        source,
        "error_message",
        "Error_Message"
      ),

      stack_trace: getValue(
        source,
        "stack_trace",
        "Stack_Trace"
      ),

      expected_behavior: getValue(
        source,
        "expected_behavior",
        "Expected_Behavior"
      ),

      actual_behavior: getValue(
        source,
        "actual_behavior",
        "Actual_Behavior"
      ),

      steps_to_reproduce: getValue(
        source,
        "steps_to_reproduce",
        "Steps_To_Reproduce"
      ),

      code_snippets:
        source.code_snippets ?? source.Code_Snippets ?? [],
    };
  }

  // Open edit form
  function handleOpenEdit() {
    if (!isOwner || !issue) return;

    setEditError("");
    setEditData(makeIssuePayload(issue));
    setIsEditing(true);
  }

  // Handle edit form changes
  function handleEditChange(e) {
    const { name, value } = e.target;

    setEditData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Save edited issue
  async function handleSaveEdit(e) {
    e.preventDefault();

    if (!isOwner || editLoading) return;

    setEditLoading(true);
    setEditError("");
    setActionMessage("");

    try {
      const payload = {
        ...editData,
        user_id: Number(issueOwnerId),
        code_snippets:
          issue.code_snippets ?? issue.Code_Snippets ?? [],
      };

      const response = await api.updateIssue(issueId, payload);

      const updatedIssue =
        response?.issue ||
        response?.data?.issue ||
        {
          ...issue,
          ...payload,
        };

      setIssue(updatedIssue);
      setIsEditing(false);
      setActionMessage("Issue updated successfully.");
    } catch (err) {
      console.error("Issue update failed:", err);

      setEditError(
        err.message || "Failed to update issue. Please try again."
      );
    } finally {
      setEditLoading(false);
    }
  }

  // Delete issue
  async function handleDeleteIssue() {
    if (!isOwner || deleteLoading) return;

    setDeleteLoading(true);
    setActionMessage("");

    try {
      await api.deleteIssue(issueId);

      localStorage.removeItem("comments_" + issueId);

      window.dispatchEvent(new Event("bookmarksChanged"));

      if (onBack) {
        onBack();
      }
    } catch (err) {
      console.error("Issue deletion failed:", err);

      setActionMessage(
        err.message || "Failed to delete issue. Please try again."
      );

      setShowDeleteConfirm(false);
    } finally {
      setDeleteLoading(false);
    }
  }

  // Add or remove bookmark
  async function handleBookmarkAction() {
    if (!issue || actionLoading) return;

    setActionLoading(true);
    setActionMessage("");

    try {
      if (isBookmarked) {
        await api.removeBookmark(issueId);

        setIsBookmarked(false);
        setActionMessage("Bookmark removed successfully.");
      } else {
        await api.addBookmark(issueId);

        setIsBookmarked(true);
        setActionMessage("Issue bookmarked successfully.");
      }

      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch (err) {
      console.error("Bookmark action failed:", err);

      setActionMessage(
        err.message || "Could not update bookmark."
      );

      await refreshBookmarkStatus();
    } finally {
      setActionLoading(false);
    }
  }

  // Change issue visibility
  async function handleToggleVisibility() {
    if (!issue || !isOwner || actionLoading) return;

    setActionLoading(true);
    setActionMessage("");

    try {
      const newVisibility =
        visibility === "private" ? "public" : "private";

      await api.updateIssue(
        issueId,
        makeIssuePayload(issue, newVisibility)
      );

      setIssue((previous) => ({
        ...previous,
        visibility: newVisibility,
        Visibility: newVisibility,
      }));

      setActionMessage(
        newVisibility === "private"
          ? "Your issue is now private."
          : "Your issue is now public."
      );

      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch (err) {
      console.error("Visibility update failed:", err);

      setActionMessage(
        err.message || "Could not change issue visibility."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // Add comment
  function handleAddComment(e) {
    e.preventDefault();

    if (!newComment.trim()) return;

    const newEntry = {
      id: Date.now(),
      author: getUserName(currentUser),
      authorImage: getUserImage(currentUser),
      role: currentUser?.role || currentUser?.Role || "Developer",
      createdAt: new Date().toISOString(),
      content: newComment.trim(),
    };

    const updated = [...comments, newEntry];

    setComments(updated);

    localStorage.setItem(
      "comments_" + issueId,
      JSON.stringify(updated)
    );

    setNewComment("");
  }

  // Copy code snippet
  async function handleCopySnippet(codeText) {
    try {
      await navigator.clipboard.writeText(codeText || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }

  // Format issue date
  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  }

  // Format comment time
  function formatTime(date) {
    if (!date) return "Time unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Time unavailable";
    }

    const seconds = Math.max(
      0,
      Math.floor((Date.now() - parsedDate.getTime()) / 1000)
    );

    if (seconds < 60) return "Just now";

    if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
    }

    if (seconds < 86400) {
      const hours = Math.floor(seconds / 3600);
      return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    }

    if (seconds < 604800) {
      const days = Math.floor(seconds / 86400);
      return `${days} ${days === 1 ? "day" : "days"} ago`;
    }

    return parsedDate.toLocaleDateString();
  }

  // Loading screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-3">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400">
          Loading issue details...
        </p>
      </div>
    );
  }

  // Error screen
  if (error || !issue) {
    return (
      <div className="p-8 rounded-2xl bg-zinc-950 border border-zinc-800 text-center">
        <p className="text-red-400 text-sm">
          {error || "Issue not found."}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm"
        >
          Back to Issues
        </button>
      </div>
    );
  }

  const id = issue.ID ?? issue.id;

  const title = getValue(issue, "issue_title", "Issue_Title");

  const description = getValue(
    issue,
    "detailed_description",
    "Detailed_Description"
  );

  const createdAt = issue.CreatedAt || issue.created_at;

  // Issue author information
  const issueAuthor = issue.user || issue.User || {};

  const issueAuthorName = isOwner
    ? getUserName(currentUser)
    : issue.author_name ||
      issue.user_name ||
      issue.username ||
      issueAuthor.name ||
      issueAuthor.username ||
      "Developer";

  const issueAuthorImage = isOwner
    ? getUserImage(currentUser)
    : issue.author_image ||
      issue.user_image ||
      issueAuthor.profile_image ||
      issueAuthor.avatar ||
      "";

  // Reusable edit input
  function renderInput(label, name, type = "text", required = false) {
    return (
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-zinc-400">
          {label}
        </label>

        <input
          type={type}
          name={name}
          value={editData[name] ?? ""}
          onChange={handleEditChange}
          required={required}
          className="w-full px-3 py-2.5 rounded-lg bg-black border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
      </div>
    );
  }

  // Reusable edit textarea
  function renderTextarea(label, name, required = false, rows = 3) {
    return (
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-zinc-400">
          {label}
        </label>

        <textarea
          name={name}
          value={editData[name] ?? ""}
          onChange={handleEditChange}
          required={required}
          rows={rows}
          className="w-full px-3 py-2.5 rounded-lg bg-black border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500 resize-y"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">

      {/* Top Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">

          {/* Back Button */}
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Issues
          </button>

          {/* Owner-only Edit and Delete */}
          {isOwner && !isEditing && (
            <>
              <button
                type="button"
                onClick={handleOpenEdit}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
              >
                <Pencil className="w-4 h-4" />
                Edit Issue
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-400 hover:bg-rose-900/60 hover:text-white text-xs font-semibold transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Issue
              </button>

              {/* Public / Private button */}
              <button
                type="button"
                onClick={handleToggleVisibility}
                disabled={actionLoading}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition disabled:opacity-50"
              >
                <Layers className="w-4 h-4" />

                {actionLoading
                  ? "Please wait..."
                  : visibility === "private"
                    ? "Make Public"
                    : "Make Private"}
              </button>
            </>
          )}

          {/* Bookmark button */}
          {!isEditing && (
            <button
              type="button"
              onClick={handleBookmarkAction}
              disabled={actionLoading}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition disabled:opacity-50 ${
                isBookmarked
                  ? "bg-yellow-950/40 border-yellow-700 text-yellow-400 hover:bg-yellow-950/70"
                  : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800"
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 fill-yellow-400" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}

              {actionLoading
                ? "Please wait..."
                : isBookmarked
                  ? "Bookmarked"
                  : "Bookmark"}
            </button>
          )}
        </div>

        {/* Issue Status and Priority */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/70 text-emerald-400 border border-emerald-800">
            {issue.status || issue.Status || "Open"}
          </span>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/70 text-rose-400 border border-rose-800 uppercase">
            {issue.priority || issue.Priority || "Normal"}
          </span>
        </div>
      </div>

      {/* Action Message */}
      {actionMessage && (
        <p className="text-xs text-zinc-300 px-1">
          {actionMessage}
        </p>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl bg-zinc-950 border border-zinc-800 p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-950 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">
                  Delete Issue?
                </h2>

                <p className="text-xs text-zinc-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-sm text-zinc-300 mb-6">
              Are you sure you want to delete
              <span className="font-semibold text-white">
                {" "}{title}
              </span>
              ?
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 text-sm font-semibold disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteIssue}
                disabled={deleteLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {deleteLoading ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Issue Form */}
      {isEditing && (
        <form
          onSubmit={handleSaveEdit}
          className="p-6 rounded-2xl bg-zinc-950 border border-indigo-700/60 space-y-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Edit Your Issue
              </h2>

              <p className="text-xs text-zinc-500 mt-1">
                Update the information below and save your changes.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setEditError("");
              }}
              className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              title="Close edit form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {editError && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800 text-sm text-rose-300">
              {editError}
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Basic Issue Information
            </h3>

            {renderInput("Issue Title", "issue_title", "text", true)}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderInput("Category", "category", "text", true)}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-400">
                  Priority
                </label>

                <select
                  name="priority"
                  value={editData.priority}
                  onChange={handleEditChange}
                  required
                  className="w-full px-3 py-2.5 rounded-lg bg-black border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {renderInput("Primary Language", "primary_language", "text", true)}
              {renderInput("Framework / Stack", "framework_stack", "text", true)}
              {renderInput("Technology Tags", "technology_tags")}
            </div>

            {renderTextarea("Detailed Description", "detailed_description", true, 5)}
          </div>

          <div className="border-t border-zinc-800" />

          {/* Environment Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Environment Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderInput("Operating System", "operating_system")}
              {renderInput("Language Version", "language_version")}
              {renderInput("Database / Cache", "database_cache")}
              {renderInput("Framework Version", "framework_version")}
            </div>

            {renderTextarea("Other Runtimes / Tools", "other_runtimes_tools")}
          </div>

          <div className="border-t border-zinc-800" />

          {/* Error Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Error Details
            </h3>

            {renderTextarea("Error Message", "error_message")}
            {renderTextarea("Stack Trace", "stack_trace", false, 5)}
            {renderTextarea("Expected Behavior", "expected_behavior")}
            {renderTextarea("Actual Behavior", "actual_behavior")}
            {renderTextarea("Steps to Reproduce", "steps_to_reproduce", false, 4)}
          </div>

          <div className="border-t border-zinc-800" />

          {/* Visibility */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Issue Visibility
            </h3>

            <select
              name="visibility"
              value={editData.visibility}
              onChange={handleEditChange}
              className="w-full px-3 py-2.5 rounded-lg bg-black border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <p className="text-xs text-zinc-500">
              Public issues can be viewed by other developers.
              Private issues are restricted.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-400">
              Your existing code snippets will be preserved when you save these changes.
            </p>
          </div>

          {/* Save and Cancel */}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setEditError("");
              }}
              disabled={editLoading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-semibold disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>

            <button
              type="submit"
              disabled={editLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {editLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Issue Details */}
      {!isEditing && (
        <>
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold">
                <Layers className="w-4 h-4" />
                <span>
                  {issue.category || issue.Category || "Engineering Problem"}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                #{id} — {title}
              </h1>

              {/* Issue Author */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-1">
                <div className="flex items-center gap-2">
                  {issueAuthorImage ? (
                    <img
                      src={issueAuthorImage}
                      alt={issueAuthorName}
                      className="w-6 h-6 rounded-full object-cover border border-zinc-700"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[11px] text-white font-bold">
                      {issueAuthorName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <span className="text-zinc-200 font-medium">
                    {issueAuthorName}
                  </span>
                </div>

                <span>•</span>

                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" />
                  <span>{formatDate(createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-zinc-900">
              <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
                Detailed Problem Description
              </h3>

              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {description || "No detailed description provided."}
              </p>
            </div>

            {/* Technical Information */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs">
              <div>
                <span className="text-zinc-500 block mb-0.5">Language</span>
                <span className="text-white font-medium">
                  {getValue(issue, "primary_language", "Primary_Language", "Not provided")}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Framework / Stack</span>
                <span className="text-white font-medium">
                  {getValue(issue, "framework_stack", "Framework_Stack", "Not provided")}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Operating System</span>
                <span className="text-white font-medium">
                  {getValue(issue, "operating_system", "Operating_System", "Not provided")}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Language Version</span>
                <span className="text-white font-medium">
                  {getValue(issue, "language_version", "Language_Version", "Not provided")}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Database / Cache</span>
                <span className="text-white font-medium">
                  {getValue(issue, "database_cache", "Database_Cache", "Not provided")}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 block mb-0.5">Framework Version</span>
                <span className="text-white font-medium">
                  {getValue(issue, "framework_version", "Framework_Version", "Not provided")}
                </span>
              </div>
            </div>

            {/* Other Tools */}
            {getValue(issue, "other_runtimes_tools", "Other_Runtimes_Tools") && (
              <div>
                <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
                  Other Runtimes / Tools
                </h3>

                <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                  {getValue(issue, "other_runtimes_tools", "Other_Runtimes_Tools")}
                </p>
              </div>
            )}

            {/* Error Message */}
            {getValue(issue, "error_message", "Error_Message") && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase text-rose-400 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  Error Message & Stack Trace
                </h3>

                <div className="p-3 rounded-xl bg-black border border-rose-950/80 text-xs font-mono text-rose-300 overflow-x-auto">
                  <p className="font-bold text-rose-400 mb-1">
                    {getValue(issue, "error_message", "Error_Message")}
                  </p>

                  {getValue(issue, "stack_trace", "Stack_Trace") && (
                    <pre className="text-zinc-400 text-[11px] whitespace-pre-wrap">
                      {getValue(issue, "stack_trace", "Stack_Trace")}
                    </pre>
                  )}
                </div>
              </div>
            )}

            {/* Expected and Actual Behavior */}
            {(getValue(issue, "expected_behavior", "Expected_Behavior") ||
              getValue(issue, "actual_behavior", "Actual_Behavior")) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
                    Expected Behavior
                  </h3>

                  <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                    {getValue(issue, "expected_behavior", "Expected_Behavior", "Not provided")}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
                    Actual Behavior
                  </h3>

                  <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                    {getValue(issue, "actual_behavior", "Actual_Behavior", "Not provided")}
                  </p>
                </div>
              </div>
            )}

            {/* Steps to Reproduce */}
            {getValue(issue, "steps_to_reproduce", "Steps_To_Reproduce") && (
              <div>
                <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
                  Steps to Reproduce
                </h3>

                <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                  {getValue(issue, "steps_to_reproduce", "Steps_To_Reproduce")}
                </p>
              </div>
            )}

            {/* Code Snippets */}
            {snippets.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase text-indigo-400 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5" />
                  Code Snippets
                </h3>

                {snippets.map((snip, index) => {
                  const code = snip.code || snip.Code || "";

                  return (
                    <div
                      key={snip.ID || snip.id || index}
                      className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-zinc-800 text-xs">
                        <span className="font-medium text-zinc-300">
                          {snip.title || snip.Title || "Snippet"}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopySnippet(code)}
                          className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}

                          <span>{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>

                      <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto bg-black">
                        {code}
                      </pre>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Discussion */}
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-6">

            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-400" />
                Discussion ({comments.length})
              </h2>
            </div>

            {/* Comments List */}
            <div className="space-y-3">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {comment.authorImage ? (
                        <img
                          src={comment.authorImage}
                          alt={comment.author || "Developer"}
                          className="w-6 h-6 rounded-full object-cover border border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] text-white font-bold shrink-0">
                          {(comment.author || "D").charAt(0).toUpperCase()}
                        </div>
                      )}

                      <span className="text-xs font-semibold text-white truncate">
                        {comment.author || "Developer"}
                      </span>

                      <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                        {comment.role || "Developer"}
                      </span>
                    </div>

                    <span className="text-[11px] text-zinc-500 whitespace-nowrap">
                      {formatTime(comment.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed pl-8 whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              ))}

              {comments.length === 0 && (
                <p className="text-sm text-zinc-500 text-center py-4">
                  No comments yet.
                </p>
              )}
            </div>

            {/* Add Comment */}
            <form
              onSubmit={handleAddComment}
              className="space-y-3 pt-3 border-t border-zinc-900"
            >
              <label className="block text-xs font-semibold uppercase text-zinc-400">
                Post an Answer or Technical Comment
              </label>

              <textarea
                required
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Suggest a fix, explain the stack trace, or share code..."
                className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Post Comment
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
