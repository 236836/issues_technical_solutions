import React, { useState } from "react";
import Header from "./Header";
import NewIssueModal from "./NewIssueModal";
import IssuesListView from "../views/IssuesListView";
import CategoriesView from "../views/CategoriesView";
import BookmarksView from "../views/BookmarksView";
import IssueDetailView from "../views/IssueDetailView";
import ProfileView from "../views/ProfileView";
import {
  LayoutDashboard,
  FileCode2,
  FolderTree,
  Bookmark,
  User,
  Plus,
  ArrowRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  Layers,
} from "lucide-react";

export default function Home({ onLogout }) {
  const [currentView, setCurrentView] = useState("issues");
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleOpenNewIssueModal() {
    setIsModalOpen(true);
  }

  function handleCloseNewIssueModal() {
    setIsModalOpen(false);
  }

  function handleSelectIssue(id) {
    setSelectedIssueId(id);
    setCurrentView("issue_detail");
  }

  function handleSelectCategory(categoryName) {
    setSelectedCategory(categoryName);
    setCurrentView("issues");
  }

  function renderMainContent() {
    if (currentView === "issues") {
      return (
        <IssuesListView
          initialCategory={selectedCategory}
          onSelectIssue={handleSelectIssue}
          onOpenNewIssue={handleOpenNewIssueModal}
        />
      );
    }

    if (currentView === "categories") {
      return <CategoriesView onSelectCategory={handleSelectCategory} />;
    }

    if (currentView === "bookmarks") {
      return (
        <BookmarksView
          onSelectIssue={handleSelectIssue}
          onBrowseIssues={() => setCurrentView("issues")}
        />
      );
    }

    if (currentView === "issue_detail") {
      return (
        <IssueDetailView
          issueId={selectedIssueId}
          onBack={() => setCurrentView("issues")}
        />
      );
    }

    if (currentView === "profile") {
      return <ProfileView onLogout={onLogout} />;
    }

    // Default: Original Developer Dashboard View
    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-zinc-900 to-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Developer Dashboard
            </h1>
            <p className="text-sm text-zinc-400">
              Track bugs, monitor resolutions, and collaborate on technical solutions.
            </p>
          </div>
          <button
            onClick={handleOpenNewIssueModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Issue</span>
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-zinc-400">Total Issues</span>
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-3">0</p>
            <p className="text-[11px] text-zinc-500 mt-1">Total registered issues</p>
          </div>

          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-zinc-400">Open Issues</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold text-amber-400 mt-3">0</p>
            <p className="text-[11px] text-zinc-500 mt-1">Awaiting solution</p>
          </div>

          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-zinc-400">In Progress</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400 mt-3">0</p>
            <p className="text-[11px] text-zinc-500 mt-1">Currently investigated</p>
          </div>

          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-zinc-400">Resolved</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400 mt-3">0</p>
            <p className="text-[11px] text-zinc-500 mt-1">Solutions verified</p>
          </div>
        </div>

        {/* Quick Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => setCurrentView("issues")}
            className="p-5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/80 hover:border-zinc-700 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white group-hover:text-indigo-400 transition">
                Browse All Issues
              </span>
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              View, search, and filter all registered developer problems.
            </p>
          </div>

          <div
            onClick={() => setCurrentView("categories")}
            className="p-5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/80 hover:border-zinc-700 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white group-hover:text-indigo-400 transition">
                Explore Categories
              </span>
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Frontend Architecture, Backend & APIs, Database, and DevOps.
            </p>
          </div>

          <div
            onClick={() => setCurrentView("bookmarks")}
            className="p-5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/80 hover:border-zinc-700 transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white group-hover:text-indigo-400 transition">
                Saved Bookmarks
              </span>
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Quickly jump back into issues you pinned for later reference.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans">
      <Header
        onLogout={onLogout}
        onOpenNewIssueModal={handleOpenNewIssueModal}
        onNavigate={(view) => setCurrentView(view)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 gap-6">
        {/* Sidebar */}
        <aside className="w-56 shrink-0 hidden md:block">
          <nav className="space-y-1.5 sticky top-24">
            <button
              onClick={() => setCurrentView("dashboard")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                currentView === "dashboard"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                setSelectedCategory("");
                setCurrentView("issues");
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                currentView === "issues"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              <span>All Issues</span>
            </button>

            <button
              onClick={() => setCurrentView("categories")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                currentView === "categories"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <FolderTree className="w-4 h-4" />
              <span>Categories</span>
            </button>

            <button
              onClick={() => setCurrentView("bookmarks")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                currentView === "bookmarks"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Bookmarks</span>
            </button>

            <div className="pt-4 border-t border-zinc-800">
              <button
                onClick={() => setCurrentView("profile")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  currentView === "profile"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Developer Profile</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 min-w-0">{renderMainContent()}</main>
      </div>

      <NewIssueModal
        isOpen={isModalOpen}
        onClose={handleCloseNewIssueModal}
      />
    </div>
  );
}

export { Home };