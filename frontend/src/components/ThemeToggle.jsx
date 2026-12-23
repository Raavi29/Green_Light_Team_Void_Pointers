// frontend/src/components/ThemeToggle.jsx
import React, { useEffect, useState } from "react";

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    const saved = window.localStorage.getItem("theme");
    return saved ? saved === "dark" : systemDark();
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  function toggle() {
    window.localStorage.setItem("theme", dark ? "light" : "dark");
    setDark(!dark);
  }
  return (
    <button type="button" className="button" onClick={toggle}>
      {dark ? "Light theme" : "Dark theme"}
    </button>
  );
}
