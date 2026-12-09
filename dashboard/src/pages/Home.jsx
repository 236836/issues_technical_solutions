import React, { useState } from "react";
import { AuthView } from "../views/AuthView";
import Home from "../components/Hero_page";
import { ThemeProvider } from "../context/ThemeContext";

export default function Home() {
  // token reading adn take token frokmo local storage 
  const [token, setToken] = useState(localStorage.getItem("token"));

  // successsful login 
  function handleLoginSuccess() {
    const userToken = localStorage.getItem("token");
    setToken(userToken); 
  }

  // Function called when user clicks Logout
  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null); 
  }


  // EXACT IF / ELSE LOGIC

  if (token) {
    //  ka token wo 
    return (
      <ThemeProvider>
        <Home onLogout={handleLogout} />
      </ThemeProvider>
    );
  } else {
    // ka token nawo
    return (
      <ThemeProvider>
        <AuthView onAuthSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }
}