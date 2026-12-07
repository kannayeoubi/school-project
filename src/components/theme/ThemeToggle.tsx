"use client";

import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("umanome-theme", next ? "dark" : "light");
    } catch {
      // localStorage боломжгүй үед зөвхөн класс солино
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Харанхуй / гэрэл горим солих"
      className="neu flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:text-clay"
    >
      <Sun size={18} strokeWidth={1.6} className="hidden dark:block" />
      <Moon size={18} strokeWidth={1.6} className="block dark:hidden" />
    </button>
  );
}
