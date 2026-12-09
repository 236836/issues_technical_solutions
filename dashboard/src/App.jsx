
import React, { useState } from "react";
import { AuthView } from "./views/AuthView";
import Home from "./components/Home";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  function handleLoginSuccess() {
    const savedToken = localStorage.getItem("token");
    setToken(savedToken);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("devresolve_active_user_id");
    setToken(null);
  }

  return (
    <ThemeProvider>
      {token ? (
        <Home onLogout={handleLogout} />
      ) : (
        <AuthView onAuthSuccess={handleLoginSuccess} />
      )}
    </ThemeProvider>
  );
}
