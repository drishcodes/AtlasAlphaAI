import { NavLink } from "react-router-dom";
import { FiBarChart2, FiBookmark, FiColumns, FiHome, FiSearch, FiSettings, FiStar } from "react-icons/fi";
import { useTheme } from "../../contexts/ThemeContext.jsx";

const links = [
  ["/", "Home", FiHome],
  ["/research", "Research", FiSearch],
  ["/watchlist", "Portfolio Watchlist", FiStar],
  ["/reports", "Saved Reports", FiBookmark],
  ["/compare", "Compare Companies", FiColumns],
  ["/settings", "Settings", FiSettings]
];

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="panel fixed inset-y-0 left-0 z-30 hidden w-72 rounded-none border-y-0 border-l-0 p-5 lg:block">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-white dark:bg-white dark:text-ink">
          <FiBarChart2 />
        </div>
        <div>
          <h1 className="font-bold">Atlas Alpha AI</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Research terminal</p>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>

      <button className="primary-button absolute bottom-5 left-5 right-5" onClick={toggleTheme}>
        {theme === "dark" ? "Light Theme" : "Dark Theme"}
      </button>
    </aside>
  );
}
