
import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import {
  Layers,
  Folder,
  Tag,
  FileQuestion,
  RefreshCw,
} from "lucide-react";

export default function CategoriesView() {
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [categoriesData, tagsData] = await Promise.all([
        api.getCategories(),
        api.getTags(),
      ]);

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setTags(Array.isArray(tagsData) ? tagsData : []);
    } catch (err) {
      setError(err.message || "Failed to load categories and tags.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const handleUpdate = () => loadData();

    window.addEventListener("taxonomy-updated", handleUpdate);

    return () => {
      window.removeEventListener("taxonomy-updated", handleUpdate);
    };
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-400">
        <RefreshCw className="h-5 w-5 animate-spin" />
        Loading categories...
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-indigo-400">
            <Layers className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Explore DevResolve
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Categories & Technologies
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            Explore issue categories and the technologies used by developers.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-800/50 bg-rose-950/30 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Issue Categories
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Browse issues by their category.
            </p>
          </div>

          <span className="rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            {categories.length} Categories
          </span>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-zinc-700">
            <Folder className="mx-auto mb-3 h-9 w-9 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
              No categories found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Categories added by the administrator will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category.id || category.name}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-indigo-500/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Folder className="h-5 w-5" />
                  </div>

                  <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-zinc-900 dark:text-zinc-300">
                    <FileQuestion className="h-3.5 w-3.5" />
                    {category.count ?? category.issueCount ?? 0} Issues
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {category.name}
                </h3>

                <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-zinc-400">
                  {category.description || "Explore issues in this category."}
                </p>

                {Array.isArray(category.tags) && category.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-zinc-800">
                    {category.tags.map((tag, index) => (
                      <span
                        key={`${tag}-${index}`}
                        className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Technology Tags */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Tag className="h-5 w-5 text-emerald-500" />
              Technology Tags
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Technologies used across developer issues.
            </p>
          </div>

          <span className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            {tags.length} Tags
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          {tags.length === 0 ? (
            <p className="py-5 text-center text-sm text-slate-500">
              No technology tags found.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag.id || tag.name}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:border-emerald-400 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  #{tag.name}
                  <span className="rounded-md bg-white/70 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-black/20 dark:text-zinc-400">
                    {tag.usageCount ?? 0}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
