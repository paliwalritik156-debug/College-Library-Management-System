import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { issueService } from "../../services/issueService";
import { useToast } from "../../hooks/useToast";

const LibrarianIssuedBooks = () => {
  const { showToast, ToastEl } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("issued");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchIssues = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (status !== "all") params.status = status;
      const res = await issueService.getAll(params);
      setIssues(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { fetchIssues(1); }, [fetchIssues]);

  return (
    <Layout type="librarian" userName="Librarian">
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">📋 Issued Books</h1>
            <p className="page-subtitle">{pagination.total} records found</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["issued", "returned", "overdue", "all"].map((s) => (
              <button key={s} className={`btn btn-sm ${status === s ? "btn-librarian" : "btn-ghost"}`} onClick={() => setStatus(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : issues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No records found</h3>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{issue.studentId?.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.studentId?.uid}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{issue.bookId?.title}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{issue.bookId?.author}</div>
                      </td>
                      <td style={{ fontSize: 13 }}>{new Date(issue.issueDate).toLocaleDateString("en-IN")}</td>
                      <td style={{ fontSize: 13, color: issue.status === "overdue" ? "var(--danger)" : "inherit" }}>
                        {new Date(issue.dueDate).toLocaleDateString("en-IN")}
                      </td>
                      <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                        {issue.returnDate ? new Date(issue.returnDate).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td>
                        <span className={`badge ${issue.status === "returned" ? "badge-success" : issue.status === "overdue" ? "badge-danger" : "badge-info"}`}>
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

            {pagination.pages > 1 && (
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 28 }}>
                <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchIssues(pagination.page - 1)}>◀</button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`btn btn-sm ${p === pagination.page ? "btn-librarian" : "btn-ghost"}`} onClick={() => fetchIssues(p)}>{p}</button>
                ))}
                <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchIssues(pagination.page + 1)}>▶</button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianIssuedBooks;
