
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { LogOut, Terminal } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export default function Header({ onLogout, onNavigate }) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  let username = "Developer";

  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);

      if (parsed?.name) {
        username = parsed.name;
      } else if (parsed?.username) {
        username = parsed.username;
      }
    } catch {
      username = "Developer";
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-black/80 backdrop-blur-md dark:border-zinc-800 dark:bg-black/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">

          {/* Brand */}
          <div
            onClick={() => onNavigate && onNavigate("dashboard")}
            className="flex cursor-pointer select-none items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <Terminal className="h-5 w-5" />
            </div>

            <span className="hidden text-base font-bold tracking-tight text-white sm:inline">
              DevIssues
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* User Profile */}
            <div
              onClick={() => onNavigate && onNavigate("profile")}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 transition hover:border-zinc-700"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-600/30 text-xs font-bold text-indigo-400">
                {username.charAt(0).toUpperCase()}
              </div>

              <span className="hidden text-xs font-medium text-zinc-300 sm:inline">
                {username}
              </span>
            </div>

            {/* Theme Selector */}
            <ThemeToggle />

            {/* Logout Button */}
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              title="Log Out"
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-600/90 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>

          </div>
        </div>
      </header>

      {/* Logout Confirmation Dialogue */}
      {showLogoutConfirm &&
        createPortal(
          <div className="fixed inset-0 z-[99999] flex min-h-screen w-screen items-center justify-center bg-black/80 p-4">

            <div className="m-auto w-full max-w-sm rounded-2xl border border-zinc-700 bg-white p-6 shadow-2xl dark:bg-zinc-900">

              <h2 className="mb-3 text-center text-xl font-bold text-gray-900 dark:text-white">
                Confirm Logout
              </h2>

              <p className="mb-6 text-center text-gray-600 dark:text-gray-300">
                Are you sure you want to logout?
              </p>

              <div className="flex justify-center gap-3">

                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="rounded-lg bg-gray-200 px-6 py-2 text-gray-800 transition hover:bg-gray-300 dark:bg-zinc-700 dark:text-white dark:hover:bg-zinc-600"
                >
                  No
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    if (onLogout) onLogout();
                  }}
                  className="rounded-lg bg-red-600 px-6 py-2 text-white transition hover:bg-red-700"
                >
                  Yes
                </button>

              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export { Header };
