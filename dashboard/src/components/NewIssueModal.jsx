import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  Check,
  FileCode,
  Terminal,
  X,
} from "lucide-react";

export default function NewIssueModal({
  isOpen,
  onClose,
  onCreated,
  categories = [],
}) {
  const defaultCategories = [
    { id: "Frontend Architecture", name: "Frontend Architecture" },
    { id: "Backend & APIs", name: "Backend & APIs" },
    { id: "Database & Storage", name: "Database & Storage" },
    { id: "DevOps & Infrastructure", name: "DevOps & Infrastructure" },
  ];

  const activeCategories =
    categories && categories.length > 0 ? categories : defaultCategories;

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(activeCategories[0].name);
  const [selectedTags, setSelectedTags] = useState(["Go", "PostgreSQL"]);
  const [tagInput, setTagInput] = useState("");
  const [language, setLanguage] = useState("Go");
  const [technology, setTechnology] = useState("Go / Gin / GORM");
  const [Priority, setPriority] = useState("Low");
  const [description, setDescription] = useState("");

  const [os, setOs] = useState("Ubuntu 24.04 LTS / Windows 11");
  const [langVersion, setLangVersion] = useState("Go 1.23");
  const [frameworkVersion, setFrameworkVersion] = useState("Gin 1.10");
  const [database, setDatabase] = useState("PostgreSQL 17");
  const [otherEnv, setOtherEnv] = useState("Docker / Nginx");

  const [errorMessage, setErrorMessage] = useState("");
  const [terminalOutput, setTerminalOutput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!categoryId && activeCategories.length > 0) {
      setCategoryId(activeCategories[0].name);
    }
  }, [activeCategories, categoryId]);

  if (!isOpen) return null;

  const handleAddTag = (tagName) => {
    const trimmed = tagName.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags([...selectedTags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagName) => {
    setSelectedTags(selectedTags.filter((tag) => tag !== tagName));
  };

  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!title.trim() || !description.trim()) {
    setError("Please provide both an issue title and description.");
    return;
  }

  setIsSubmitting(true);
  setError(null);

  const payload = {
    issue_title: title.trim(),
    category: categoryId || activeCategories[0].name,
    priority: Priority,
    primary_language: language,
    framework_stack: technology,
    technology_tags: selectedTags.join(", "),
    detailed_description: description.trim(),

    operating_system: os,
    language_version: langVersion,
    database_cache: database,
    framework_version: frameworkVersion,
    other_runtimes_tools: otherEnv,

    error_message: errorMessage,
    stack_trace: terminalOutput,
  };

  try {
    // Send issue to Go backend and PostgreSQL
    const response = await fetch("http://localhost:8070/api/issues", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create issue");
    }

    alert("Issue created successfully!");

    if (onCreated) {
      onCreated(data.issue.ID);
    }

    onClose();

  } catch (err) {
    setError(err.message || "Failed to connect to backend");
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Create Developer Technical Issue
              </h2>
              <p className="text-xs text-zinc-400">
                Document technical problems, stack traces, reproduction steps, and environment specs.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="new-issue-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
              Issue Title *
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PostgreSQL SASL authentication failed on port 5432"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white"
            />
          </div>

          {/* Category, Priority, Language, Framework */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white cursor-pointer"
              >
                {activeCategories.map((c) => {
                  const val = c.name || c.id;
                  return (
                    <option key={val} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Priority
              </label>
              <select
                value={Priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Primary Language
              </label>
              <input
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="e.g. Go, JavaScript, Python"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Framework / Stack
              </label>
              <input
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
                placeholder="e.g. Gin / GORM / React"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>
          </div>

          {/* Technology Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
              Technology Tags
            </label>
            <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-zinc-900 border border-zinc-800">
              {selectedTags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 text-xs border border-indigo-800"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder="Type tag and press Enter..."
                className="flex-1 min-w-[140px] bg-transparent text-xs text-white outline-none"
              />
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your technical problem in detail..."
              className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white"
            />
          </div>

          {/* Environment Details */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <h4 className="text-xs font-bold uppercase text-indigo-400 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5" />
              Environment & Infrastructure Details
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={os}
                onChange={(e) => setOs(e.target.value)}
                placeholder="Operating System"
                className="w-full p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />

              <input
                value={langVersion}
                onChange={(e) => setLangVersion(e.target.value)}
                placeholder="Language Version"
                className="w-full p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />

              <input
                value={database}
                onChange={(e) => setDatabase(e.target.value)}
                placeholder="Database / Cache"
                className="w-full p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>
          </div>

          {/* Error Message & Stack Trace */}
          <div className="space-y-3">
            <input
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              placeholder="Error Message (e.g. FATAL: password authentication failed)"
              className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white"
            />

            <textarea
              rows={3}
              value={terminalOutput}
              onChange={(e) => setTerminalOutput(e.target.value)}
              placeholder="Stack Trace / Terminal Output"
              className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white font-mono"
            />
          </div>
        </form>

        {/* Footer Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800 bg-zinc-900/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="new-issue-form"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/30"
          >
            {isSubmitting ? (
              "Publishing..."
            ) : (
              <>
                <Check className="w-4 h-4" />
                Publish Issue
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export { NewIssueModal };