"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Sun, Moon } from "@phosphor-icons/react/dist/ssr";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => !document.documentElement.classList.contains("light");

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => true);

  useEffect(() => {
    if (localStorage.getItem("brainrot-theme") === "light") {
      document.documentElement.classList.add("light");
    }
  }, []);

  const toggle = () => {
    document.documentElement.classList.toggle("light", dark);
    localStorage.setItem("brainrot-theme", dark ? "light" : "dark");
  };

  return (
    <button
      onClick={toggle}
      className="fixed top-3 right-3 z-50 w-9 h-9 flex items-center justify-center rounded-lg border-2 transition-all cursor-pointer shadow-[2px_2px_0px_var(--panel-shadow)] hover:shadow-[1px_1px_0px_var(--panel-shadow)] hover:translate-x-px hover:translate-y-px"
      style={{
        background: "var(--panel-bg)",
        borderColor: "var(--panel-border)",
        color: "var(--muted-strong)",
      }}
      aria-label="Toggle theme"
    >
      {dark ? (
        <Sun weight="fill" className="w-5 h-5" />
      ) : (
        <Moon weight="fill" className="w-5 h-5" />
      )}
    </button>
  );
}
