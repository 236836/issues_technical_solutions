
import React, { useState } from "react";
import { AuthView } from "../views/AuthView";
import Home from "./Home";
import { ThemeProvider } from "../context/ThemeContext";

export default function HeroPage() {
  // Get token from localStorage
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  // After successful login
  function handleLoginSuccess() {
    const userToken = localStorage.getItem("token");
    setToken(userToken);
  }

  // Logout function
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("devresolve_active_user_id");

    setToken(null);
  }

  // Show dashboard if logged in
  if (token) {
    return (
      <ThemeProvider>
        <Home onLogout={handleLogout} />
      </ThemeProvider>
    );
  }

  // Show login/register page if not logged in
  return (
    <ThemeProvider>
      <AuthView onAuthSuccess={handleLoginSuccess} />
    </ThemeProvider>
  );
}
