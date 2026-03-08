import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const AppShell = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const displayName = user?.name?.trim() || user?.email || "User";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleThemeToggle = () => {
    toggleTheme();
    setMenuOpen(false);
  };

  const themeToggleLabel = theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme";

  return (
    <div className="app-shell">
      <header className="app-shell-header">
        <div className="brand-block">
          <p className="eyebrow">Crypto Portfolio Tracker</p>
          <h1 className="brand-title">Portfolio Workspace</h1>
        </div>
        <nav className="tab-nav" aria-label="Primary">
          <NavLink to="/home" className={({ isActive }) => `tab-link${isActive ? " active" : ""}`}>
            Home
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => `tab-link${isActive ? " active" : ""}`}>
            Dashboard
          </NavLink>
        </nav>
        <div className="shell-actions" ref={menuRef}>
          <button
            type="button"
            className={`user-chip user-menu-trigger${menuOpen ? " open" : ""}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <span>{displayName}</span>
            <span className="menu-caret">▾</span>
          </button>

          {menuOpen && (
            <div className="user-menu" role="menu" aria-label="User Menu">
              <button type="button" className="user-menu-item" onClick={() => handleNavigate("/settings")}>
                Settings
              </button>
              <button type="button" className="user-menu-item" onClick={handleThemeToggle}>
                {themeToggleLabel}
              </button>
              <button type="button" className="user-menu-item danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
