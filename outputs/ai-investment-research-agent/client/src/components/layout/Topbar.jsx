import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../../contexts/ThemeContext.jsx";

export function Topbar() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-black/10 bg-white/75 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-ink/75 lg:hidden">
      <div className="flex items-center justify-between">
        <strong>Atlas Alpha AI</strong>
        <button className="icon-button" onClick={toggleTheme} title="Toggle theme">
          {theme === "dark" ? <FiSun /> : <FiMoon />}
        </button>
      </div>
    </header>
  );
}
