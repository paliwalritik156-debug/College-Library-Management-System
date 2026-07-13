import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { issueService, returnRequestService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../hooks/useToast";

const StudentReturnRequest = () => {
  const { activeStudent } = useApp();
  const { showToast, ToastEl } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(null);

  const fetchIssues = async () => {
    if (!activeStudent) {
      setLoading(false);
      return;
    }
    try {
      const res = await issueService.getByStudent(activeStudent._id);
      const active = res.data.data.filter((i) => i.status !== "returned");
      setIssues(active);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [activeStudent]);

  const handleReturn = async (issue) => {
    setRequesting(issue._id);
    try {
      await returnRequestService.create({
        studentId: activeStudent._id,
        bookId: issue.bookId._id,
        issueBookId: issue._id,
      });
      showToast(`✅ Return request sent for "${issue.bookId.title}"`, "success");
      // Optional: Refresh issues to reflect state changes if handled locally
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setRequesting(null);
    }
  };

  return (
    <Layout type="student" userName={activeStudent?.name}>
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">↩️ Return Request</h1>
            <p className="page-subtitle">Request a return for your issued books</p>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : !activeStudent ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>Please log in</h3>
            <p>You must be logged in to request a return.</p>
          </div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <h3>No books to return</h3>
            <p>You have no active issued books.</p>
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
                  <th>Action</th>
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
                    <td style={{ fontSize: 13, color: issue.status === "overdue" ? "var(--danger)" : "inherit" }}>
                      {new Date(issue.dueDate).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <span className={`badge ${issue.status === "overdue" ? "badge-danger" : "badge-info"}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => handleReturn(issue)}
                        disabled={requesting === issue._id}
                      >
                        {requesting === issue._id ? "Sending..." : "Request Return"}
                      </button>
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

export default StudentReturnRequest;
