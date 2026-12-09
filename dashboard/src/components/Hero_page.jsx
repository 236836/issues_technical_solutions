import React, { useState, useEffect } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { NewIssueModal } from "./NewIssueModal";
import { DashboardView } from "../views/DashboardView";
import { IssuesListView } from "../views/IssuesListView";
import { IssueDetailView } from "../views/IssueDetailView";
import { CategoriesView } from "../views/CategoriesView";
import { TagsView } from "../views/TagsView";
import { TrendingView } from "../views/TrendingView";
import { BookmarksView } from "../views/BookmarksView";
import { ProfileView } from "../views/ProfileView";
import { AdminPortalView } from "../views/AdminPortalView";
import { api } from "../api";

export default function Home({ onLogout }) {
  // Safe default user so it never crashes
  const [currentUser, setCurrentUser] = useState({
    id: "usr-1",
    name: "Developer",
    username: "developer",
    email: "saeed@gmail.com",
    role: "Developer",
  });

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [bookmarkCount, setBookmarkCount] = useState(0);

  const [currentView, setCurrentView] = useState("dashboard");
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterTag, setFilterTag] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [isNewIssueOpen, setIsNewIssueOpen] = useState(false);

  async function loadData() {
    try {
      const cats = await api.getCategories();
      const tgs = await api.getTags();
      // const bms = await api.getBookmarks();
      const me = await api.getMe();

      if (cats) setCategories(cats);
      if (tgs) setTags(tgs);
      // if (bms) setBookmarkCount(bms.length);
      if (me) setCurrentUser(me);
    } catch (err) {
      console.log("Loading dashboard data...");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleSelectIssue(issueId) {
    setSelectedIssueId(issueId);
    setCurrentView("issue_detail");
  }

  function handleSelectUser(userId) {
    setSelectedUserId(userId);
    setCurrentView("leaderboard");
  }

  function handleSelectCategory(catId) {
    setFilterCategory(catId);
    setFilterTag("all");
    setCurrentView("issues");
  }

  function handleSelectTag(tagName) {
    setFilterTag(tagName);
    setFilterCategory("all");
    setCurrentView("issues");
  }

  function handleNavigate(view) {
    setCurrentView(view);
    if (view !== "issues") {
      setFilterCategory("all");
      setFilterTag("all");
    }
    if (view === "leaderboard" && !selectedUserId && currentUser) {
      setSelectedUserId(currentUser.id);
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 flex flex-col">
      <Header
        currentUser={currentUser}
        onOpenNewIssue={() => setIsNewIssueOpen(true)}
        onLogout={onLogout}
        onSelectIssue={handleSelectIssue}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          bookmarkCount={bookmarkCount}
        />

        <main className="flex-1">
          {currentView === "dashboard" && (
            <DashboardView
              currentUser={currentUser}
              onSelectIssue={handleSelectIssue}
              onNavigate={handleNavigate}
              onOpenNewIssue={() => setIsNewIssueOpen(true)}
              onSelectCategory={handleSelectCategory}
              onSelectTag={handleSelectTag}
            />
          )}

          {currentView === "issues" && (
            <IssuesListView
              onSelectIssue={handleSelectIssue}
              onOpenNewIssue={() => setIsNewIssueOpen(true)}
              categories={categories}
              tags={tags}
              initialCategory={filterCategory}
              initialTag={filterTag}
              searchQuery={searchQuery}
            />
          )}

          {currentView === "issue_detail" && selectedIssueId && (
            <IssueDetailView
              issueId={selectedIssueId}
              currentUser={currentUser}
              onBack={() => setCurrentView("issues")}
              onSelectIssue={handleSelectIssue}
              onSelectUser={handleSelectUser}
            />
          )}

          {currentView === "categories" && (
            <CategoriesView
              onSelectCategory={handleSelectCategory}
              onSelectTag={handleSelectTag}
              currentUser={currentUser}
            />
          )}

          {currentView === "tags" && (
            <TagsView onSelectTag={handleSelectTag} />
          )}

          {currentView === "trending" && (
            <TrendingView
              onSelectIssue={handleSelectIssue}
              onSelectTag={handleSelectTag}
              onSelectCategory={handleSelectCategory}
            />
          )}

          {currentView === "bookmarks" && (
            <BookmarksView
              onSelectIssue={handleSelectIssue}
              onSelectTag={handleSelectTag}
              onSelectCategory={handleSelectCategory}
            />
          )}

          {currentView === "leaderboard" && (
            <ProfileView
              userId={selectedUserId || currentUser.id}
              onSelectIssue={handleSelectIssue}
              onSelectUser={handleSelectUser}
              currentUser={currentUser}
            />
          )}

          {currentView === "admin" && (
            <AdminPortalView
              currentUser={currentUser}
              onSelectIssue={handleSelectIssue}
            />
          )}
        </main>
      </div>

      <NewIssueModal
        isOpen={isNewIssueOpen}
        onClose={() => setIsNewIssueOpen(false)}
        onCreated={(issueId) => {
          handleSelectIssue(issueId);
          loadData();
        }}
        categories={categories}
        tags={tags}
      />
    </div>
  );
}