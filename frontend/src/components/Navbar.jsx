import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Navbar.css";

const pathMap = {
  dashboard: "Dashboard",
  books: "Books",
  search: "Search Books",
  "my-books": "My Issued Books",
  "return-request": "Return Request",
  fines: "Fine Details",
  history: "Borrow History",
  profile: "Profile",
  students: "Students",
  "issue-requests": "Issue Requests",
  "issued-books": "Issued Books",
  "return-requests": "Return Requests",
  overdue: "Overdue Books",
  add: "Add Book",
};

const Navbar = ({ type = "librarian", onMenuToggle, userName, onLogout }) => {
  const { pathname } = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const segments = pathname.split("/").filter(Boolean);
  const currentKey = segments[segments.length - 1];
  const currentPage = pathMap[currentKey] || "Dashboard";

  const isStudent = type === "student";

  return (
    <header className={`navbar navbar-${type}`}>
      <div className="navbar-left">
        <button className="navbar-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          <span className="material-icons-round">menu</span>
        </button>
        <div className="navbar-breadcrumb">
          <span className="bc-root">{isStudent ? "Student" : "Librarian"}</span>
          <span className="bc-sep">›</span>
          <span className="bc-current">{currentPage}</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-time">
          {time.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
          <span style={{ opacity: 0.4, margin: "0 6px" }}>|</span>
          {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
        </div>
        <div className={`navbar-portal-badge badge-${type}`}>
          {isStudent ? "🎓 Student" : "📚 Librarian"}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 16 }}>
          <div className={`navbar-avatar nav-avatar-${type}`}>
            {userName ? userName.charAt(0).toUpperCase() : isStudent ? "S" : "L"}
          </div>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{userName || (isStudent ? "Student" : "Librarian")}</span>
          <button 
            className="btn btn-danger btn-sm" 
            style={{ marginLeft: 16, padding: "6px 12px", display: "flex", alignItems: "center", gap: 4 }}
            onClick={() => {
              // The logout function is in context, but Navbar isn't using it yet. Let me import it.
              // I will just use the standard onClick hook and call logout.
              // Wait, I need to pass it from props or use context directly.
              onLogout();
            }}
          >
            <span className="material-icons-round" style={{ fontSize: 16 }}>logout</span>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
