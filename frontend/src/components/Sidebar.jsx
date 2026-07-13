import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

const studentNav = [
  { section: "Main", items: [
    { to: "/student/dashboard", label: "Dashboard", icon: "dashboard" },
    { to: "/student/search", label: "Search Books", icon: "search" },
  ]},
  { section: "My Library", items: [
    { to: "/student/my-books", label: "My Issued Books", icon: "bookmark" },
    { to: "/student/return-request", label: "Return Request", icon: "assignment_return" },
    { to: "/student/fines", label: "Fine Details", icon: "payments" },
    { to: "/student/history", label: "Borrow History", icon: "history" },
  ]},
  { section: "Account", items: [
    { to: "/student/profile", label: "Profile", icon: "person" },
  ]},
];

const librarianNav = [
  { section: "Overview", items: [
    { to: "/librarian/dashboard", label: "Dashboard", icon: "dashboard" },
  ]},
  { section: "Catalog", items: [
    { to: "/librarian/books", label: "Books", icon: "menu_book" },
    { to: "/librarian/books/add", label: "Add Book", icon: "add_circle" },
  ]},
  { section: "Members", items: [
    { to: "/librarian/students", label: "Students", icon: "school" },
  ]},
  { section: "Circulation", items: [
    { to: "/librarian/issue-requests", label: "Issue Requests", icon: "inbox" },
    { to: "/librarian/issued-books", label: "Issued Books", icon: "library_books" },
    { to: "/librarian/return-requests", label: "Return Requests", icon: "assignment_return" },
    { to: "/librarian/overdue", label: "Overdue Books", icon: "schedule" },
  ]},
  { section: "Finance", items: [
    { to: "/librarian/fines", label: "Fine Report", icon: "payments" },
  ]},
];

const Sidebar = ({ type = "librarian", isOpen, onClose, userName }) => {
  const navigate = useNavigate();
  const navItems = type === "student" ? studentNav : librarianNav;
  const isStudent = type === "student";

  const handleLogout = () => {
    onClose && onClose();
    navigate("/");
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar sidebar-${type} ${isOpen ? "open" : ""}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className={`sidebar-logo-icon icon-${type}`}>📖</div>
          <div>
            <div className="sidebar-logo-title">LibraryMS</div>
            <div className="sidebar-logo-sub">{isStudent ? "Student Portal" : "Librarian Portal"}</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          {navItems.map((group) => (
            <div key={group.section} className="nav-group">
              <div className="nav-section-label">{group.section}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-item nav-item-${type} ${isActive ? "active" : ""}`
                  }
                  onClick={onClose}
                >
                  <span className="material-icons-round nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className={`sidebar-avatar avatar-${type}`}>
              {userName ? userName.charAt(0).toUpperCase() : isStudent ? "S" : "L"}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{userName || (isStudent ? "Student" : "Librarian")}</div>
              <div className="sidebar-user-role">{isStudent ? "Student Account" : "Admin Account"}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span className="material-icons-round" style={{ fontSize: 18 }}>logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
