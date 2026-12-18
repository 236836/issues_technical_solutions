
import React, { useCallback, useEffect, useState } from "react";
import {
  Bookmark,
  FileQuestion,
  Flame,
  LayoutDashboard,
  Layers,
  Shield,
  Tag,
  Trophy,
  ClipboardList,
  Folder,
  RefreshCw,
} from "lucide-react";
import { api } from "../api";

export const Sidebar = ({
  currentView,
  onNavigate,
  currentUser,
  bookmarkCount = 0,
}) => {
  const isAdmin = currentUser?.account_type === "admin";

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const loadTaxonomy = useCallback(async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        api.getCategories(),
        api.getTags(),
      ]);

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setTags(Array.isArray(tagsData) ? tagsData : []);
    } catch (error) {
      console.error("Failed to load sidebar categories and tags:", error);
    }
  }, []);

  useEffect(() => {
    loadTaxonomy();

    const handleTaxonomyUpdate = () => loadTaxonomy();

    window.addEventListener("taxonomy-updated", handleTaxonomyUpdate);

    return () => {
      window.removeEventListener("taxonomy-updated", handleTaxonomyUpdate);
    };
  }, [loadTaxonomy]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "issues", label: "All Issues", icon: FileQuestion },
    { id: "my-issues", label: "My Issues", icon: ClipboardList },
    { id: "trending", label: "Trending", icon: Flame, badge: "Hot" },
    { id: "categories", label: "Categories", icon: Layers },
    { id: "tags", label: "Technology Tags", icon: Tag },
    {
      id: "bookmarks",
      label: "My Bookmarks",
      icon: Bookmark,
      count: bookmarkCount,
    },
    { id: "leaderboard", label: "Developers & Rep", icon: Trophy },
  ];

  const navButtonClass = (active) =>
    `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition ${
      active
        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
    }`;

  return (
    <aside className="w-full shrink-0 md:w-64">
      <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white">
            {currentUser?.username || "Developer"}
          </span>

          <span
            className={`rounded-full px-2 py-1 text-xs font-bold ${
              isAdmin
                ? "bg-amber-100 text-amber-700"
                : "bg-indigo-100 text-indigo-700"
            }`}
          >
            {isAdmin ? "ADMIN" : "USER"}
          </span>
        </div>

        <p className="mt-2 text-xs text-zinc-400">{currentUser?.email}</p>
      </div>

      <div className="space-y-4 md:sticky md:top-20 md:space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 shadow-xs dark:border-zinc-800 dark:bg-black dark:shadow-none sm:p-3">
          <div className="hidden px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500 md:block">
            Navigation
          </div>

          <nav className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-none cursor-pointer items-center justify-between whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition sm:py-2.5 sm:text-sm md:w-full ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2 sm:gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>

                  <span className="ml-2 flex items-center gap-1.5">
                    {item.badge && (
                      <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300">
                        {item.badge}
                      </span>
                    )}

                    {item.count > 0 && (
                      <span className="rounded-full bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dynamic Categories */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-zinc-800 dark:bg-black">
          <div className="mb-2 flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-indigo-500" />
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Issue Categories
              </h3>
            </div>

            <button
              onClick={loadTaxonomy}
              title="Refresh categories"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-indigo-500 dark:hover:bg-zinc-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {categories.map((category) => (
              <button
                key={category.id || category.name}
                onClick={() => onNavigate("categories")}
                className={navButtonClass(currentView === "categories")}
              >
                <Folder className="h-4 w-4 shrink-0 text-indigo-400" />
                <span className="min-w-0 flex-1 truncate">
                  {category.name}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {category.count ?? 0}
                </span>
              </button>
            ))}

            {categories.length === 0 && (
              <p className="px-3 py-2 text-xs text-slate-500">
                No categories added yet.
              </p>
            )}
          </div>
        </div>

        {/* Dynamic Technology Tags */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-zinc-800 dark:bg-black">
          <div className="mb-3 flex items-center gap-2 px-2">
            <Tag className="h-3.5 w-3.5 text-emerald-500" />
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Technology Tags
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag.id || tag.name}
                onClick={() => onNavigate("tags")}
                className="max-w-full truncate rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-medium text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-100 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
              >
                #{tag.name}
              </button>
            ))}

            {tags.length === 0 && (
              <p className="px-2 py-1 text-xs text-slate-500">
                No tags added yet.
              </p>
            )}
          </div>
        </div>

        {/* Admin Navigation */}
        {isAdmin && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-2.5 dark:border-amber-500/30 dark:bg-zinc-950 sm:p-3">
            <div className="flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <Shield className="h-3.5 w-3.5" />
              Admin Management
            </div>

            <button
              onClick={() => onNavigate("admin")}
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition sm:text-sm ${
                currentView === "admin"
                  ? "bg-amber-500 font-semibold text-slate-950 shadow-sm"
                  : "text-amber-800 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-zinc-900"
              }`}
            >
              <Shield className="h-4 w-4" />
              Control Center
            </button>
          </div>
        )}

        {currentUser && (
          <div className="hidden space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-zinc-800 dark:bg-black sm:block">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-white">
                {currentUser.username}
              </span>
              <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-bold text-indigo-700">
                {isAdmin ? "ADMIN" : "USER"}
              </span>
            </div>

            <div className="text-xs text-slate-500 dark:text-zinc-400">
              {currentUser.role}
            </div>

            <div className="text-xs text-slate-500 dark:text-zinc-400">
              Reputation: {currentUser.reputation} Points
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
