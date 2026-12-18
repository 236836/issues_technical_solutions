
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("devresolve-theme") || "system";
  });

  useEffect(() => {
    const systemTheme = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const applyTheme = () => {
      const isDark =
        theme === "dark" ||
        (theme === "system" && systemTheme.matches);

      document.documentElement.classList.toggle("dark", isDark);
    };

    localStorage.setItem("devresolve-theme", theme);
    applyTheme();

    if (theme === "system") {
      systemTheme.addEventListener("change", applyTheme);

      return () => {
        systemTheme.removeEventListener("change", applyTheme);
      };
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
