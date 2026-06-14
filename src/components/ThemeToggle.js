"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Ic } from "./icons";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <span className="icon-btn" aria-hidden="true" />;

  const dark = resolvedTheme === "dark";

  const toggle = () => {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    setTheme(dark ? "light" : "dark");
    window.setTimeout(() => root.classList.remove("theme-anim"), 360);
  };

  return (
    <button className="icon-btn" aria-label="Toggle theme" onClick={toggle}>
      {dark ? <Ic.sun /> : <Ic.moon />}
    </button>
  );
}
