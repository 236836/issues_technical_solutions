
import React, { useEffect, useState } from "react";
import { api } from "../api";
import {
  Bookmark,
  Trash2,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

export default function BookmarksView({
  onSelectIssue,
  onBrowseIssues,
}) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookmarks() {
    try {
      setLoading(true);
      setError("");

      const response = await api.getBookmarks();

      let items = [];

      if (Array.isArray(response)) {
        items = response;
      } else if (Array.isArray(response?.bookmarks)) {
        items = response.bookmarks;
      } else if (Array.isArray(response?.data)) {
        items = response.data;
      }

      setBookmarks(items);

    } catch (err) {
      setError(err.message || "Unable to load bookmarks.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookmarks();
  }, []);

  async function handleRemoveBookmark(issueId) {
    if (!issueId) {
      setError("Issue ID is missing. Cannot remove this bookmark.");
      return;
    }

    try {
      await api.removeBookmark(issueId);

      setBookmarks((previous) =>
        previous.filter((bookmark) => {
          const issue = bookmark.issue || bookmark;

          return String(
            issue.id || bookmark.issue_id || bookmark.issueId
          ) !== String(issueId);
        })
      );

    } catch (err) {
      setError(err.message || "Unable to remove bookmark.");
    }
  }

  function getIssue(bookmark) {
    return bookmark.issue || bookmark;
  }

  function getIssueId(bookmark) {
    const issue = getIssue(bookmark);

    return (
      issue.id ||
      bookmark.issue_id ||
      bookmark.issueId ||
      null
    );
  }

  if (loading) {
    return (
      <div className="p-10 text-center text-zinc-400">
        Loading your bookmarks...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-indigo-400" />

            <h1 className="text-2xl font-bold text-white">
              My Bookmarks
            </h1>
          </div>

          <p className="text-sm text-zinc-400 mt-2">
            Your saved technical issues.
          </p>
        </div>

        <button
          onClick={loadBookmarks}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs hover:bg-zinc-800"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-950 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {bookmarks.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-zinc-950 border border-zinc-800">

          <Bookmark className="w-12 h-12 mx-auto text-zinc-600" />

          <h2 className="text-lg font-semibold text-white mt-4">
            No Bookmarks Yet
          </h2>

          <p className="text-sm text-zinc-400 mt-2">
            You have not saved any issues yet.
          </p>

          <button
            onClick={onBrowseIssues}
            className="mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Browse Issues
          </button>

        </div>
      ) : (
        <div className="space-y-4">

          {bookmarks.map((bookmark, index) => {
            const issue = getIssue(bookmark);
            const issueId = getIssueId(bookmark);

            const title =
              issue.issue_title ||
              issue.title ||
              "Untitled Issue";

            const description =
              issue.description ||
              issue.issue_description ||
              "No description available.";

            const category =
              issue.category ||
              issue.category_name ||
              "Uncategorized";

            const priority = issue.priority || "Normal";

            return (
              <div
                key={issueId || bookmark.id || index}
                className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700"
              >

                <div className="flex items-start justify-between gap-4">

                  <div className="min-w-0 flex-1">

                    <h2 className="text-base font-semibold text-white">
                      {title}
                    </h2>

                    <p className="text-sm text-zinc-400 mt-2 line-clamp-3">
                      {description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-4">

                      <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs">
                        {category}
                      </span>

                      <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs">
                        {priority}
                      </span>

                    </div>

                  </div>

                  <div className="flex flex-col gap-2 shrink-0">

                    <button
                      onClick={() => {
                        if (issueId) {
                          onSelectIssue(issueId);
                        }
                      }}
                      disabled={!issueId}
                      className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40"
                      title="Open issue"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRemoveBookmark(issueId)}
                      disabled={!issueId}
                      className="p-2 rounded-lg bg-rose-950 text-rose-400 hover:bg-rose-900 disabled:opacity-40"
                      title="Remove bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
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
