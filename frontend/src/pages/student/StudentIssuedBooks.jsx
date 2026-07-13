import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { issueService, returnRequestService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../hooks/useToast";

const calculateDays = (dueDate) => {
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffMs = due - now;
  const days = Math.ceil(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
  if (diffMs >= 0) {
    return `${days} Days Left`;
  } else {
    return `Overdue by ${days} Days`;
  }
};

const StudentIssuedBooks = () => {
  const { activeStudent } = useApp();
  const { showToast, ToastEl } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      if (!activeStudent) {
        setLoading(false);
        return;
      }
      try {
        const res = await issueService.getByStudent(activeStudent._id);
        const active = res.data.data.filter((i) => i.status !== "returned");
        setIssues(active);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [activeStudent]);

  const handleReturn = async (issue) => {
    setReturning(issue._id);
    try {
      await returnRequestService.create({ 
        studentId: activeStudent._id, 
        bookId: issue.bookId._id, 
        issueBookId: issue._id 
      });
      showToast(`Return request sent for approval`, "success");
      setIssues((prev) => prev.map((i) => i._id === issue._id ? { ...i, status: "return requested" } : i));
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setReturning(null);
    }
  };

  return (
    <Layout type="student" userName={activeStudent?.name}>
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">🔖 My Issued Books</h1>
            <p className="page-subtitle">Currently active book loans</p>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : !activeStudent ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>Please log in</h3>
            <p>You must be logged in to view your issued books.</p>
          </div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <h3>No active books</h3>
            <p>You don't have any books currently issued.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {issues.map((issue) => (
              <div key={issue._id} className="card" style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <div style={{ width: 60, height: 80, background: "var(--bg-input)", borderRadius: "var(--r-sm)", flexShrink: 0, overflow: "hidden" }}>
                  {issue.bookId?.coverImage && <img src={issue.bookId.coverImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{issue.bookId?.title}</h3>
                  <p style={{ fontSize: 13, color: "var(--accent-2)" }}>by {issue.bookId?.author}</p>
                  
                  <div style={{ display: "flex", gap: 20, marginTop: 12, fontSize: 12, color: "var(--text-secondary)", flexWrap: "wrap" }}>
                    <div><span style={{ color: "var(--text-muted)" }}>Issued:</span> {new Date(issue.issueDate).toLocaleDateString("en-IN")}</div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Due:</span>{" "}
                      <span style={{ color: issue.status === "overdue" ? "var(--danger)" : "inherit" }}>
                        {new Date(issue.dueDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Remaining:</span>{" "}
                      <span style={{ color: issue.status === "overdue" ? "var(--danger)" : "var(--success)", fontWeight: 700 }}>
                        {calculateDays(issue.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div style={{ textAlign: "right", minWidth: 120 }}>
                  <div className={`badge ${issue.status === "overdue" ? "badge-danger" : "badge-info"}`} style={{ marginBottom: 8 }}>
                    {issue.status.toUpperCase()}
                  </div>
                  {issue.fine > 0 && (
                    <div style={{ color: "var(--danger)", fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
                      Fine: ₹{issue.fine}
                    </div>
                  )}
                  {issue.status === "return requested" ? (
                    <div style={{ fontSize: 13, color: "var(--warning)", fontWeight: 600, marginTop: 8 }}>
                      ⏳ Waiting For Librarian Approval
                    </div>
                  ) : (
                    <button 
                      className="btn btn-student btn-sm" 
                      onClick={() => handleReturn(issue)}
                      disabled={returning === issue._id}
                      style={{ width: "100%" }}
                    >
                      {returning === issue._id ? "Returning..." : "Return Book"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentIssuedBooks;
