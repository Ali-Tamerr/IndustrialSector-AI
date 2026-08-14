"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const ThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("dark");

  const applyThemeToDOM = useCallback((newTheme) => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      const body = document.body;
      
      if (newTheme === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
        if (body) {
          body.style.backgroundColor = "#06080c";
          body.style.color = "#e2e8f0";
        }
      } else {
        root.classList.remove("dark");
        root.classList.add("light");
        if (body) {
          body.style.backgroundColor = "#f8fafc";
          body.style.color = "#334155";
        }
      }
    }
  }, []);

  const setTheme = useCallback((newTheme) => {
    setThemeState(newTheme);
    if (typeof window !== "undefined") {
      localStorage.setItem("appTheme", newTheme);
      applyThemeToDOM(newTheme);
      window.dispatchEvent(new CustomEvent("appThemeChanged", { detail: newTheme }));
    }
  }, [applyThemeToDOM]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const nextTheme = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        localStorage.setItem("appTheme", nextTheme);
        applyThemeToDOM(nextTheme);
        window.dispatchEvent(new CustomEvent("appThemeChanged", { detail: nextTheme }));
      }
      return nextTheme;
    });
  }, [applyThemeToDOM]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("appTheme") || "dark";
      setThemeState(savedTheme);
      applyThemeToDOM(savedTheme);

      const handleStorage = (e) => {
        if (e.key === "appTheme" && e.newValue) {
          setThemeState(e.newValue);
          applyThemeToDOM(e.newValue);
        }
      };

      const handleCustomTheme = (e) => {
        if (e.detail) {
          setThemeState(e.detail);
          applyThemeToDOM(e.detail);
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener("appThemeChanged", handleCustomTheme);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("appThemeChanged", handleCustomTheme);
      };
    }
  }, [applyThemeToDOM]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
