import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      {/* Animated background */}
      <div className="landing-bg">
        <div className="bg-orb orb1" />
        <div className="bg-orb orb2" />
        <div className="bg-orb orb3" />
        <div className="bg-grid" />
      </div>

      {/* Content */}
      <div className="landing-content">
        {/* Header */}
        <div className="landing-header">
          <div className="landing-logo">
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              <span className="logo-title">College Library</span>
              <span className="logo-sub">Management System</span>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="landing-hero">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Online Library System
          </div>
          <h1 className="hero-title">
            📚 Library Management
            <span className="hero-title-accent"> System</span>
          </h1>
          <p className="hero-subtitle">
            Knowledge at Your Fingertips
          </p>
          <p className="hero-desc">
            A unified platform for students to browse, borrow, and manage books —
            and for librarians to manage the catalog, track issues, and handle fines.
          </p>
        </div>

        {/* Portal Cards */}
        <div className="portal-cards">
          {/* Student Card */}
          <div className="portal-card portal-card-student">
            <div className="portal-card-glow glow-student" />
            <div className="portal-icon-wrap icon-student">
              <span className="portal-emoji">👨‍🎓</span>
            </div>
            <h2 className="portal-title">Student Portal</h2>
            <p className="portal-desc">
              Browse the catalog, request books, track your issued books,
              view fines, and manage your borrow history.
            </p>
            <ul className="portal-features">
              <li><span className="feat-dot dot-student" />Browse &amp; Search Books</li>
              <li><span className="feat-dot dot-student" />Request &amp; Return Books</li>
              <li><span className="feat-dot dot-student" />View Fine Details</li>
              <li><span className="feat-dot dot-student" />Borrow History</li>
            </ul>
            <button
              className="btn btn-student btn-lg portal-btn"
              onClick={() => navigate("/student/login")}
            >
              <span className="material-icons-round">login</span>
              Student Login
            </button>
          </div>

          {/* Divider */}
          <div className="portal-divider">
            <div className="divider-line" />
            <span className="divider-text">OR</span>
            <div className="divider-line" />
          </div>

          {/* Librarian Card */}
          <div className="portal-card portal-card-librarian">
            <div className="portal-card-glow glow-librarian" />
            <div className="portal-icon-wrap icon-librarian">
              <span className="portal-emoji">👨‍💼</span>
            </div>
            <h2 className="portal-title">Librarian Portal</h2>
            <p className="portal-desc">
              Manage the book catalog, approve issue and return requests,
              track overdue books, and generate fine reports.
            </p>
            <ul className="portal-features">
              <li><span className="feat-dot dot-librarian" />Manage Books &amp; Students</li>
              <li><span className="feat-dot dot-librarian" />Approve Issue Requests</li>
              <li><span className="feat-dot dot-librarian" />Handle Return &amp; Fines</li>
              <li><span className="feat-dot dot-librarian" />Reports &amp; Analytics</li>
            </ul>
            <button
              className="btn btn-librarian btn-lg portal-btn"
              onClick={() => navigate("/librarian/login")}
            >
              <span className="material-icons-round">login</span>
              Librarian Login
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="landing-footer">
          <p>📚 College Library Management System · Built with MERN Stack</p>
          <p>15-day loan period · ₹10 fine per day · Available 24/7</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
