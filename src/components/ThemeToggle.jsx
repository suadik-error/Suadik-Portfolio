import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  const Icon = isDark ? Sun : Moon;
  return (
    <button className="studio-theme-toggle" type="button" onClick={onToggle} aria-label={label} title={label}>
      <Icon size={19} aria-hidden="true" />
    </button>
  );
}
