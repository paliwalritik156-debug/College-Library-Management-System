import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import DashboardCard from "../../components/DashboardCard";
import { dashboardService } from "../../services/dashboardService";
import { issueService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";

const StudentFines = () => {
  const { activeStudent } = useApp();
  const [data, setData] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!activeStudent) {
        setLoading(false);
        return;
      }
      try {
        const [dashRes, issueRes] = await Promise.all([
          dashboardService.getStudentDashboard(activeStudent._id),
          issueService.getByStudent(activeStudent._id),
        ]);
        setData(dashRes.data.data);
        const fineIssues = issueRes.data.data.filter((i) => i.fine > 0);
        setIssues(fineIssues);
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
            <h1 className="page-title">💰 Fine Details</h1>
            <p className="page-subtitle">View your fine history and pending amounts</p>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : !activeStudent ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>Please log in</h3>
            <p>You must be logged in to view your fines.</p>
          </div>
        ) : (
          <>
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 32 }}>
              <DashboardCard label="Current Fine" value={`₹${issues.filter(i => i.status !== 'returned').reduce((s, i) => s + i.fine, 0)}`} icon="⚠️" color="orange" />
              <DashboardCard label="Returned Books Fine" value={`₹${issues.filter(i => i.status === 'returned').reduce((s, i) => s + i.fine, 0)}`} icon="✅" color="green" />
              <DashboardCard label="Total Fine" value={`₹${issues.reduce((s, i) => s + i.fine, 0)}`} icon="💰" color="red" />
              <DashboardCard label="Late Days" value={Math.floor(issues.reduce((s, i) => s + i.fine, 0) / 10)} icon="⏳" color="purple" />
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Fine History</h3>
              {issues.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <div className="empty-state-icon">🎉</div>
                  <h3>No Fines</h3>
                  <p>You have never been fined. Great job!</p>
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
                        <th>Fine Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issues.map((issue) => (
                        <tr key={issue._id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{issue.bookId?.title || "—"}</div>
                          </td>
                          <td style={{ fontSize: 13 }}>{new Date(issue.issueDate).toLocaleDateString("en-IN")}</td>
                          <td style={{ fontSize: 13, color: "var(--danger)" }}>{new Date(issue.dueDate).toLocaleDateString("en-IN")}</td>
                          <td style={{ fontSize: 13 }}>
                            {issue.returnDate ? new Date(issue.returnDate).toLocaleDateString("en-IN") : "Pending"}
                          </td>
                          <td style={{ color: "var(--danger)", fontWeight: 700 }}>₹{issue.fine}</td>
                          <td>
                            <span className={`badge ${issue.status === "returned" ? "badge-success" : "badge-warning"}`}>
                              {issue.status === "returned" ? "Paid" : "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            <div className="card" style={{ padding: 24, marginTop: 24, background: "var(--info-light)", borderColor: "var(--info)", color: "var(--info)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <span className="material-icons-round">info</span> Fine Policy
              </h3>
              <p style={{ fontSize: 13, lineHeight: 1.6 }}>
                Books can be kept for up to <strong>15 days</strong> without any fine. 
                After the due date, a fine of <strong>₹10 per day</strong> will be charged automatically.
              </p>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default StudentFines;
