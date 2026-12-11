import React, { useState } from "react";
import { Plus, LogOut, Terminal } from "lucide-react";

export default function Header({ onLogout, onOpenNewIssueModal, onNavigate }) {
  let username = "Developer";

  const storedUser = localStorage.getItem("user");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);

      if (parsed && parsed.name) {
        username = parsed.name;
      } else if (parsed && parsed.username) {
        username = parsed.username;
      }
    } catch (e) {
      username = "Developer";
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Brand */}
        <div
          onClick={() => onNavigate && onNavigate("dashboard")}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
            <Terminal className="w-5 h-5" />
          </div>

          <span className="font-bold text-base tracking-tight text-white hidden sm:inline">
            DevIssues
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* New Issue */}
          <button
            onClick={onOpenNewIssueModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Issue</span>
          </button>

          {/* User Profile */}
          <div
            onClick={() => onNavigate && onNavigate("profile")}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-400 font-bold flex items-center justify-center text-xs border border-indigo-500/20">
              {username.charAt(0).toUpperCase()}
            </div>

            <span className="text-xs font-medium text-zinc-300 hidden sm:inline">
              {username}
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            title="Log Out"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-600/90 border border-rose-500/30 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>

        </div>
      </div>

      {/* Logout Confirmation Dialogue */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center mt-80 bg-black/90 p-4">

          <div className="bg-white dark:bg-zinc-900 border border-zinc-700 p-6 rounded-xl shadow-xl w-full max-w-sm">

            <h2 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              Confirm Logout
            </h2>

            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you SURE you want to Logout ?
            </p>

            <div className="flex justify-end gap-3">

              {/* No Button */}
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-5 py-2 rounded-lg bg-gray-200 dark:bg-zinc-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-zinc-600 transition"
              >
                No
              </button>

              {/* Yes Button */}
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                Yes
              </button>

            </div>
          </div>
        </div>
      )}

    </header>
  );
}

export { Header };