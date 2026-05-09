"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function setDocumentTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

function applyTheme(theme: Theme) {
  setDocumentTheme(theme);
  localStorage.setItem("sweetcloud-theme", theme);
  window.dispatchEvent(new Event("sweetcloud-theme"));
}

function getThemeSnapshot(): Theme {
  const stored = localStorage.getItem("sweetcloud-theme");

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const notify = () => {
    callback();
  };

  window.addEventListener("storage", notify);
  window.addEventListener("sweetcloud-theme", notify);
  media.addEventListener("change", notify);

  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("sweetcloud-theme", notify);
    media.removeEventListener("change", notify);
  };
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore<Theme>(subscribe, getThemeSnapshot, () => "light");

  useEffect(() => {
    setDocumentTheme(theme);
  }, [theme]);

  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(nextTheme);
      }}
      className="nav-link"
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
    >
      <Icon size={17} />
      <span className="truncate">{theme === "dark" ? "Light theme" : "Dark theme"}</span>
    </button>
  );
}
