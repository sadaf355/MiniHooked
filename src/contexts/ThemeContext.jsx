import React, { createContext, useState, useEffect, useContext } from "react";
import { THEME_LIGHT, THEME_DARK } from "../constants";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("minihooked_theme");
    return saved === THEME_DARK ? THEME_DARK : THEME_LIGHT;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === THEME_DARK) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("minihooked_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === THEME_LIGHT ? THEME_DARK : THEME_LIGHT));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === THEME_DARK }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
