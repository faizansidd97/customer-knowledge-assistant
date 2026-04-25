import { useEffect, useRef, useState } from "react";

function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    return "dark";
  }
  return "light";
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M9 1v2M9 15v2M1 9h2M15 9h2M3.22 3.22l1.41 1.41M13.37 13.37l1.41 1.41M3.22 14.78l1.41-1.41M13.37 4.63l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M15 10.5A7 7 0 017.5 3a7 7 0 100 12 7 7 0 007.5-4.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}
function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 1.5A5.5 5.5 0 003.5 7v3.5L2 12h14l-1.5-1.5V7A5.5 5.5 0 009 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M7 12v.5a2 2 0 004 0V12" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  );
}

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

export default function Navbar({ user, onLogout }) {
  const [theme, setTheme] = useState(initTheme);
  const [search, setSearch] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("theme", next);
  };

  return (
    <header style={styles.navbar}>
      <div className="search-bar" style={{ width: "260px" }}>
        <span className="search-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="clear-btn" onClick={() => setSearch("")}>×</button>
        )}
      </div>

      <div style={styles.actions}>
        <button
          className="btn-icon"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>

        <button className="btn-icon" title="Notifications" style={{ position: "relative" }}>
          <BellIcon />
          <span style={styles.notifDot} />
        </button>

        <div ref={menuRef} style={{ position: "relative" }}>
          <button
            style={styles.avatarBtn}
            onClick={() => setShowUserMenu((v) => !v)}
          >
            <div className="avatar" style={{ width: "36px", height: "36px", fontSize: "13px" }}>
              {getInitials(user?.name)}
            </div>
          </button>

          {showUserMenu && (
            <div style={styles.userMenu}>
              <div style={styles.userMenuHeader}>
                <p style={styles.userName}>{user?.name || "User"}</p>
                <p style={styles.userEmail}>{user?.email || ""}</p>
              </div>
              <div style={styles.userMenuDivider} />
              <button style={styles.userMenuItem} onClick={onLogout}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M11 11l3-3-3-3M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const styles = {
  navbar: {
    height: "60px",
    background: "var(--navbar-bg)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
    flexShrink: 0,
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  notifDot: {
    position: "absolute",
    top: "6px",
    right: "6px",
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "var(--violet-500)",
    border: "1.5px solid var(--navbar-bg)",
  },
  avatarBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "2px",
    borderRadius: "50%",
    transition: "box-shadow 0.2s ease",
  },
  userMenu: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 0,
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    boxShadow: "var(--shadow-md)",
    minWidth: "180px",
    padding: "8px",
    zIndex: 200,
    animation: "fadeUp 0.15s ease",
  },
  userMenuHeader: {
    padding: "8px 12px 10px",
  },
  userName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "14px",
    fontWeight: "600",
    color: "var(--text-primary)",
  },
  userEmail: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "12px",
    color: "var(--text-muted)",
    marginTop: "2px",
  },
  userMenuDivider: {
    height: "1px",
    background: "var(--border)",
    margin: "4px 0",
  },
  userMenuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 12px",
    background: "none",
    border: "none",
    borderRadius: "var(--radius-sm)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "14px",
    color: "#ef4444",
    cursor: "pointer",
    transition: "background 0.15s ease",
  },
};
