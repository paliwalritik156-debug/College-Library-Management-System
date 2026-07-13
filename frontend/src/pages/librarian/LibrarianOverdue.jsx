import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { issueService } from "../../services/issueService";

const LibrarianOverdue = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await issueService.getAll({ status: "overdue", limit: 200 });
        setIssues(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <Layout type="librarian" userName="Librarian">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">⚠️ Overdue Books</h1>
            <p className="page-subtitle">Currently active books that have crossed their due date</p>
          </div>
        </div>

        {loading ? <Loader /> : issues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>No Overdue Books</h3>
            <p>All issued books are within their return periods.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Book</th>
                  <th>Due Date</th>
                  <th>Days Overdue</th>
                  <th>Current Fine</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => {
                  const due = new Date(issue.dueDate);
                  const now = new Date();
                  const diffTime = Math.max(0, now.getTime() - due.getTime());
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                  return (
                    <tr key={issue._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{issue.studentId?.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.studentId?.email}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{issue.bookId?.title}</div>
                      </td>
                      <td style={{ fontSize: 13, color: "var(--danger)" }}>
                        {due.toLocaleDateString("en-IN")}
                      </td>
                      <td style={{ fontWeight: 700, color: "var(--danger)" }}>
                        {diffDays} days
                      </td>
                      <td style={{ color: "var(--danger)", fontWeight: 700 }}>
                        ₹{issue.fine}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianOverdue;
