import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import DashboardCard from "../../components/DashboardCard";
import { issueService } from "../../services/issueService";

const LibrarianFines = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all"); // "all", "pending", "paid"

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await issueService.getAll({ limit: 500 });
        const allFines = res.data.data.filter((i) => i.fine > 0);
        setIssues(allFines);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const pendingFines = issues.filter(i => i.status !== "returned");
  const paidFines = issues.filter(i => i.status === "returned");

  const totalPending = pendingFines.reduce((acc, curr) => acc + curr.fine, 0);
  const totalPaid = paidFines.reduce((acc, curr) => acc + curr.fine, 0);

  const displayedIssues = status === "all" ? issues : status === "pending" ? pendingFines : paidFines;

  return (
    <Layout type="librarian" userName="Librarian">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">💰 Fine Report</h1>
            <p className="page-subtitle">Track pending and collected fines</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["all", "pending", "paid"].map((s) => (
              <button key={s} className={`btn btn-sm ${status === s ? "btn-librarian" : "btn-ghost"}`} onClick={() => setStatus(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : (
          <>
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 32 }}>
              <DashboardCard label="Total Expected Fines" value={`₹${totalPending + totalPaid}`} icon="💰" color="blue" />
              <DashboardCard label="Fines Collected (Paid)" value={`₹${totalPaid}`} icon="✅" color="green" />
              <DashboardCard label="Fines Pending (Unpaid)" value={`₹${totalPending}`} icon="⚠️" color="orange" />
            </div>

            {displayedIssues.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">✅</div>
                <h3>No fines to show</h3>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Book</th>
                      <th>Due Date</th>
                      <th>Fine Amount</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedIssues.map((issue) => (
                      <tr key={issue._id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{issue.studentId?.name}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.studentId?.uid}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{issue.bookId?.title}</div>
                        </td>
                        <td style={{ fontSize: 13 }}>{new Date(issue.dueDate).toLocaleDateString("en-IN")}</td>
                        <td style={{ color: "var(--danger)", fontWeight: 800, fontSize: 15 }}>₹{issue.fine}</td>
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
          </>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianFines;
