import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import DashboardCard from "../../components/DashboardCard";
import Loader from "../../components/Loader";
import { dashboardService } from "../../services/dashboardService";
import { issueService, issueRequestService, returnRequestService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const { activeStudent } = useApp();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const [pendingReqs, setPendingReqs] = useState(0);
  const [pendingReturns, setPendingReturns] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        if (activeStudent) {
          const [dashRes, issueRes, reqRes, retRes] = await Promise.all([
            dashboardService.getStudentDashboard(activeStudent._id),
            issueService.getByStudent(activeStudent._id),
            issueRequestService.getByStudent(activeStudent._id),
            returnRequestService.getByStudent(activeStudent._id),
          ]);
          setData(dashRes.data.data);
          setIssues(issueRes.data.data);
          setPendingReqs(reqRes.data.data.filter(r => r.status === "pending").length);
          setPendingReturns(retRes.data.data.filter(r => r.status === "pending").length);
        } else {
          // Guest: just show zeros
          setData({ currentlyIssued: 0, totalBorrowed: 0, currentFine: 0, totalFine: 0 });
          setIssues([]);
        }
      } catch {
        setData({ currentlyIssued: 0, totalBorrowed: 0, currentFine: 0, totalFine: 0 });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activeStudent]);

  const overdueBooks = issues.filter((i) => i.status === "overdue");
  const activeIssues = issues.filter((i) => i.status !== "returned");
  const returnedBooks = issues.filter((i) => i.status === "returned");

  const statCards = [
    { label: "Books Issued", value: data?.currentlyIssued ?? 0, icon: "📋", color: "blue" },
    { label: "Books Returned", value: returnedBooks.length, icon: "↩️", color: "green" },
    { label: "Pending Requests", value: pendingReqs, icon: "📨", color: "purple" },
    { label: "Pending Returns", value: pendingReturns, icon: "⏳", color: "cyan" },
    { label: "Books Due", value: overdueBooks.length, icon: "⚠️", color: "orange" },
    { label: "Current Fine", value: `₹${data?.currentFine ?? 0}`, icon: "💰", color: "red" },
  ];

  return (
    <Layout type="student" userName={activeStudent?.name}>
      <div className="page-container">
        {/* Welcome */}
        <div className="student-welcome">
          <div className="welcome-bg-glow" />
          <div className="welcome-left">
            <div className="welcome-avatar">
              {activeStudent ? activeStudent.name.charAt(0).toUpperCase() : "S"}
            </div>
            <div>
              <h2 className="welcome-name">
                Welcome back, {activeStudent?.name || "Student"} 👋
              </h2>
              <p className="welcome-meta">
                {activeStudent ? `${activeStudent.uid} · ${activeStudent.course} (${activeStudent.stream})` : "Guest Mode"}
              </p>
            </div>
          </div>
          <div className="welcome-actions">
            <button className="btn btn-student" onClick={() => navigate("/student/search")}>
              <span className="material-icons-round">search</span>
              Search Books
            </button>
          </div>
        </div>

        {loading ? (
          <Loader text="Loading your data..." />
        ) : (
          <>
            {/* Stats */}
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(5, 1fr)", marginBottom: 28 }}>
              {statCards.map((c) => (
                <DashboardCard key={c.label} {...c} />
              ))}
            </div>

            {/* My Active Books */}
            <div className="sd-section">
              <div className="sd-section-header">
                <h3 className="sd-section-title">📋 My Active Books</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate("/student/my-books")}>
                  View All
                </button>
              </div>
              {activeIssues.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <div className="empty-state-icon">📭</div>
                  <h3>No books currently issued</h3>
                  <p>Browse the catalog and request a book!</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Fine</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeIssues.slice(0, 5).map((issue) => (
                        <tr key={issue._id}>
                          <td>
                            <div style={{ fontWeight: 700 }}>{issue.bookId?.title || "—"}</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.bookId?.author}</div>
                          </td>
                          <td style={{ fontSize: 13 }}>{new Date(issue.issueDate).toLocaleDateString("en-IN")}</td>
                          <td style={{ fontSize: 13, color: issue.status === "overdue" ? "var(--danger)" : "inherit" }}>
                            {new Date(issue.dueDate).toLocaleDateString("en-IN")}
                          </td>
                          <td>
                            <span className={`badge ${issue.status === "overdue" ? "badge-danger" : "badge-info"}`}>
                              {issue.status}
                            </span>
                          </td>
                          <td style={{ color: issue.fine > 0 ? "var(--danger)" : "var(--text-muted)", fontWeight: 700 }}>
                            {issue.fine > 0 ? `₹${issue.fine}` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="sd-quick-actions">
              {[
                { label: "Search Books", icon: "search", to: "/student/search", color: "var(--student-primary)" },
                { label: "Return Request", icon: "assignment_return", to: "/student/return-request", color: "var(--warning)" },
                { label: "Fine Details", icon: "payments", to: "/student/fines", color: "var(--danger)" },
                { label: "Borrow History", icon: "history", to: "/student/history", color: "var(--success)" },
              ].map((a) => (
                <button key={a.label} className="quick-action-btn" onClick={() => navigate(a.to)}>
                  <span className="material-icons-round" style={{ color: a.color, fontSize: 28 }}>{a.icon}</span>
                  <span>{a.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default StudentDashboard;
