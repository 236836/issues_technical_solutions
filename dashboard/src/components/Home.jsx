
import React, { useState } from "react";
import Header from "./Header";
import NewIssueModal from "./NewIssueModal";
import { AdminPortalView } from "../views/AdminPortalView";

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
  ShieldCheck,
  Plus,
  ArrowRight,
} from "lucide-react";

export default function Home({ onLogout }) {
  const [currentView, setCurrentView] = useState("issues");
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const isAdmin = currentUser?.account_type === "admin";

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
          onOpenNewIssue={() => setIsModalOpen(true)}
        />
      );
    }

    if (currentView === "categories") {
      return (
        <CategoriesView onSelectCategory={handleSelectCategory} />
      );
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

    if (currentView === "admin" && isAdmin) {
      return (

        
        <div className="p-6 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <AdminPortalView
      currentUser={currentUser}
      onSelectIssue={handleSelectIssue}
    />
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-7 h-7 text-amber-400" />
            <h1 className="text-2xl font-bold text-white">
              Admin Control Center
            </h1>
          </div>

          <p className="text-sm text-zinc-400">
            Welcome, {currentUser?.username}. You are logged in as an administrator.
          </p>

          <p className="text-xs text-zinc-500 mt-3">
            Admin management features can be added here.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6">

        <div className="p-8 rounded-2xl bg-gradient-to-r from-indigo-950 to-zinc-950 border border-zinc-800">
          <h1 className="text-3xl font-bold text-white">
            Developer Dashboard
          </h1>

          <p className="text-sm text-zinc-400 mt-2">
            Track bugs, monitor resolutions, and collaborate on technical solutions.
          </p>

          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-5 flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            New Issue
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <button
            onClick={() => setCurrentView("issues")}
            className="text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900"
          >
            <div className="flex justify-between">
              <span className="text-sm font-semibold">Browse Issues</span>
              <ArrowRight className="w-4 h-4" />
            </div>
            <p className="text-xs text-zinc-400 mt-2">
              View and search developer problems.
            </p>
          </button>

          <button
            onClick={() => setCurrentView("categories")}
            className="text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900"
          >
            <div className="flex justify-between">
              <span className="text-sm font-semibold">Categories</span>
              <ArrowRight className="w-4 h-4" />
            </div>
            <p className="text-xs text-zinc-400 mt-2">
              Explore issue categories.
            </p>
          </button>

          <button
            onClick={() => setCurrentView("bookmarks")}
            className="text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900"
          >
            <div className="flex justify-between">
              <span className="text-sm font-semibold">Saved Bookmarks</span>
              <ArrowRight className="w-4 h-4" />
            </div>
            <p className="text-xs text-zinc-400 mt-2">
              Open your saved issues.
            </p>
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col">

      <Header
        onLogout={onLogout}
        onOpenNewIssueModal={() => setIsModalOpen(true)}
        onNavigate={(view) => setCurrentView(view)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 gap-6">

        <aside className="w-56 shrink-0 hidden md:block">

          {/* Account Information */}
          <div className="mb-4 p-4 rounded-xl bg-zinc-950 border border-zinc-800">

            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-white">
                {currentUser?.username || "Developer"}
              </span>

              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                isAdmin
                  ? "bg-amber-100 text-amber-700"
                  : "bg-indigo-100 text-indigo-700"
              }`}>
                {isAdmin ? "ADMIN" : "USER"}
              </span>
            </div>

            <p className="text-xs text-zinc-400 mt-2">
              {currentUser?.email || ""}
            </p>
          </div>

          <nav className="space-y-1.5 sticky top-24">

            <button
              onClick={() => setCurrentView("dashboard")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === "dashboard"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => {
                setSelectedCategory("");
                setCurrentView("issues");
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === "issues"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              All Issues
            </button>

            <button
              onClick={() => setCurrentView("categories")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === "categories"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <FolderTree className="w-4 h-4" />
              Categories
            </button>

            <button
              onClick={() => setCurrentView("bookmarks")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === "bookmarks"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Bookmarks
            </button>

            {isAdmin && (
              <button
                onClick={() => setCurrentView("admin")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  currentView === "admin"
                    ? "bg-amber-600 text-white"
                    : "text-amber-400 hover:bg-zinc-900"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Control Center
              </button>
            )}

            <div className="pt-4 border-t border-zinc-800">
              <button
                onClick={() => setCurrentView("profile")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  currentView === "profile"
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-400 hover:bg-zinc-900"
                }`}
              >
                <User className="w-4 h-4" />
                Developer Profile
              </button>
            </div>

          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          {renderMainContent()}
        </main>

      </div>

      <NewIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

    </div>
  );
}

export { Home };
