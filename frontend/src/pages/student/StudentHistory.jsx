import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { issueService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";

const StudentHistory = () => {
  const { activeStudent } = useApp();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!activeStudent) {
        setLoading(false);
        return;
      }
      try {
        const res = await issueService.getByStudent(activeStudent._id);
        setIssues(res.data.data); // All history including returned
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [activeStudent]);

  return (
    <Layout type="student" userName={activeStudent?.name}>
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">📜 Borrow History</h1>
            <p className="page-subtitle">A complete record of your library activity</p>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : !activeStudent ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>Please log in</h3>
            <p>You must be logged in to view your history.</p>
          </div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No History</h3>
            <p>You haven't borrowed any books yet.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Fine</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{issue.bookId?.title || "—"}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.bookId?.author}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{new Date(issue.issueDate).toLocaleDateString("en-IN")}</td>
                    <td style={{ fontSize: 13 }}>{new Date(issue.dueDate).toLocaleDateString("en-IN")}</td>
                    <td style={{ fontSize: 13, color: issue.returnDate ? "var(--success)" : "var(--text-muted)" }}>
                      {issue.returnDate ? new Date(issue.returnDate).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td style={{ color: issue.fine > 0 ? "var(--danger)" : "var(--text-muted)", fontWeight: issue.fine > 0 ? 700 : 400 }}>
                      {issue.fine > 0 ? `₹${issue.fine}` : "—"}
                    </td>
                    <td>
                      <span className={`badge ${
                        issue.status === "returned" ? "badge-success" : 
                        issue.status === "overdue" ? "badge-danger" : "badge-info"
                      }`}>
                        {issue.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentHistory;
