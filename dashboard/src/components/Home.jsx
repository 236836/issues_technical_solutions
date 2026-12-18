
import React, { useState } from "react";
import Header from "./Header";
import NewIssueModal from "./NewIssueModal";
import { AdminPortalView } from "../views/AdminPortalView";

import IssuesListView from "../views/IssuesListView";
import CategoriesView from "../views/CategoriesView";
import BookmarksView from "../views/BookmarksView";
import IssueDetailView from "../views/IssueDetailView";
import ProfileView from "../views/ProfileView";
import MyIssuesView from "../views/MyIssuesView";

import {
  LayoutDashboard,
  FileCode2,
  FolderTree,
  Bookmark,
  User,
  ShieldCheck,
  ArrowRight,
  ClipboardList,
} from "lucide-react";

export default function Home({ onLogout }) {
  const [currentView, setCurrentView] = useState("issues");
  const [previousView, setPreviousView] = useState("issues");

  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Get logged-in user
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const isAdmin =
    String(currentUser?.account_type || "").toLowerCase() === "admin";

  // Open selected issue
  function handleSelectIssue(id) {
    setPreviousView(currentView);
    setSelectedIssueId(id);
    setCurrentView("issue_detail");
  }

  // Open selected category
  function handleSelectCategory(categoryName) {
    setSelectedCategory(categoryName);
    setCurrentView("issues");
  }

  // Main page content
  function renderMainContent() {
    // Dashboard
    if (currentView === "dashboard") {
      return (
        <div className="space-y-6">
          <div className="p-8 rounded-2xl bg-gradient-to-r from-indigo-950 to-zinc-950 border border-zinc-800">
            <h1 className="text-3xl font-bold text-white">
              Developer Dashboard
            </h1>

            <p className="text-sm text-zinc-400 mt-2">
              Log issues, track fixes, and solve problems together.
            </p>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Browse Issues */}
            <button
              onClick={() => setCurrentView("issues")}
              className="group text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900 hover:border-indigo-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-white group-hover:text-indigo-400">
                  Browse Issues
                </span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400" />
              </div>

              <p className="text-xs text-zinc-400 mt-2">
                View and search developer problems.
              </p>
            </button>

            {/* Categories */}
            <button
              onClick={() => setCurrentView("categories")}
              className="group text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900 hover:border-indigo-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-white group-hover:text-indigo-400">
                  Categories
                </span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400" />
              </div>

              <p className="text-xs text-zinc-400 mt-2">
                Explore issue categories.
              </p>
            </button>

            {/* Saved Bookmarks */}
            <button
              onClick={() => setCurrentView("bookmarks")}
              className="group text-left p-5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-900 hover:border-indigo-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-white group-hover:text-indigo-400">
                  Saved Bookmarks
                </span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400" />
              </div>

              <p className="text-xs text-zinc-400 mt-2">
                Open all your saved issues.
              </p>
            </button>

          </div>
        </div>
      );
    }

    // All Issues
    if (currentView === "issues") {
      return (
        <IssuesListView
          initialCategory={selectedCategory}
          onSelectIssue={handleSelectIssue}
          onOpenNewIssue={() => setIsModalOpen(true)}
        />
      );
    }

    // My Issues
    if (currentView === "my-issues") {
      return (
        <MyIssuesView
          currentUser={currentUser}
          onSelectIssue={handleSelectIssue}
        />
      );
    }

    // Categories
    if (currentView === "categories") {
      return (
        <CategoriesView
          onSelectCategory={handleSelectCategory}
        />
      );
    }

    // All Bookmarks
    if (currentView === "bookmarks" || currentView === "my_bookmarks") {
      return (
        <BookmarksView
          currentUser={currentUser}
          onSelectIssue={handleSelectIssue}
          onBrowseIssues={() => setCurrentView("issues")}
        />
      );
    }

    // Issue Details
    if (currentView === "issue_detail") {
      return (
        <IssueDetailView
          issueId={selectedIssueId}
          currentUser={currentUser}
          onBack={() => setCurrentView(previousView)}
        />
      );
    }

    // Developer Profile
    if (currentView === "profile") {
      return (
        <ProfileView
          currentUser={currentUser}
          userId={currentUser?.id ?? currentUser?.ID}
          onSelectIssue={handleSelectIssue}
        />
      );
    }

    // Admin Control Center
    if (currentView === "admin" && isAdmin) {
      return (
        <div className="p-6 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-7 h-7 text-amber-400" />

            <h1 className="text-2xl font-bold text-white">
              Admin Control Center
            </h1>
          </div>

          <p className="text-sm text-zinc-400 mb-5">
            Welcome, {currentUser?.username || "Admin"}.
            You are logged in as an administrator.
          </p>

          <AdminPortalView
            currentUser={currentUser}
            onSelectIssue={handleSelectIssue}
          />
        </div>
      );
    }

    // Fallback
    return (
      <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800">
        <h2 className="text-xl font-bold text-white">
          Page not found
        </h2>

        <button
          onClick={() => setCurrentView("issues")}
          className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white"
        >
          Back to Issues
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col">

      {/* Header */}
      <Header
        onLogout={onLogout}
        onOpenNewIssueModal={() => setIsModalOpen(true)}
        onNavigate={(view) =>
          setCurrentView(
            view === "my_bookmarks" ? "bookmarks" : view
          )
        }
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 gap-6">

        {/* Sidebar */}
        <aside className="w-56 shrink-0 hidden md:block">

          {/* Account Information */}
          <div className="mb-4 p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-white">
                {currentUser?.username || "Developer"}
              </span>

              <span
                className={`px-2 py-1 rounded-full text-xs font-bold ${
                  isAdmin
                    ? "bg-amber-100 text-amber-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {isAdmin ? "ADMIN" : "USER"}
              </span>
            </div>

            <p className="text-xs text-zinc-400 mt-2">
              {currentUser?.email || ""}
            </p>
          </div>

          {/* Navigation */}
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
              onClick={() => setCurrentView("my-issues")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === "my-issues"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              My Issues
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

            {/* Single Bookmarks Option */}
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

            {/* Admin */}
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

            {/* Profile */}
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
                Profile
              </button>
            </div>

          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {renderMainContent()}
        </main>

      </div>

      {/* New Issue Modal */}
      <NewIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

    </div>
  );
}

export { Home };
