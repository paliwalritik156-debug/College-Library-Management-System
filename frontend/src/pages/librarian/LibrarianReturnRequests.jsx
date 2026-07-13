import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import Loader from "../../components/Loader";
import { returnRequestService, issueService, issueRequestService } from "../../services/issueService";
import { useToast } from "../../hooks/useToast";

const LibrarianReturnRequests = () => {
  const { showToast, ToastEl } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("pending");

  const [viewStudent, setViewStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    if (viewStudent) {
      const fetchDetails = async () => {
        setDetailsLoading(true);
        try {
          const res = await issueService.getByStudent(viewStudent._id);
          const issues = res.data.data;
          const active = issues.filter(i => i.status !== "returned");
          const returned = issues.filter(i => i.status === "returned");
          const lateCount = returned.filter(i => i.fine > 0).length;
          const fine = active.reduce((acc, curr) => acc + (curr.fine || 0), 0);
          
          // Count pending requests
          const reqs = await issueRequestService.getAll({ status: "pending" });
          const pendingReqCount = reqs.data.data.filter(r => r.studentId?._id === viewStudent._id).length;
          
          setStudentDetails({ history: issues, active, returned, currentFine: fine, lateCount, pendingReqCount });
        } catch (e) {
          showToast("Failed to load student details", "error");
        } finally {
          setDetailsLoading(false);
        }
      };
      fetchDetails();
    }
  }, [viewStudent]);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await returnRequestService.getAll(status !== "all" ? { status } : {});
      setRequests(res.data.data);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleConfirm = async (id) => {
    try {
      const res = await returnRequestService.confirm(id);
      showToast(res.data.message, "success");
      fetchRequests();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleReject = async (id) => {
    const remarks = window.prompt("Reason for rejection (e.g. Physical book not received):");
    if (remarks === null) return;
    try {
      await returnRequestService.reject(id, remarks);
      showToast("Return request rejected", "info");
      fetchRequests();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  return (
    <Layout type="librarian" userName="Librarian">
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">↩️ Return Requests</h1>
            <p className="page-subtitle">Verify physical books and confirm returns</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["pending", "confirmed", "rejected", "all"].map((s) => (
              <button key={s} className={`btn btn-sm ${status === s ? "btn-librarian" : "btn-ghost"}`} onClick={() => setStatus(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <h3>No requests found</h3>
            <p>You have no {status} return requests.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Book Info</th>
                  <th>Issue & Due Dates</th>
                  <th>Request Date</th>
                  <th>Fine</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--librarian-primary)", cursor: "pointer" }} onClick={() => setViewStudent(req.studentId)}>
                        {req.studentId?.name} ℹ️
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>UID: {req.studentId?.uid}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.bookId?.title}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>ISBN: {req.bookId?.isbn}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12 }}><span style={{ color: "var(--text-muted)" }}>Issued:</span> {new Date(req.issueBookId?.issueDate).toLocaleDateString("en-IN")}</div>
                      <div style={{ fontSize: 12 }}><span style={{ color: "var(--text-muted)" }}>Due:</span> {new Date(req.issueBookId?.dueDate).toLocaleDateString("en-IN")}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{new Date(req.requestDate).toLocaleDateString("en-IN")}</td>
                    <td style={{ color: req.fine > 0 ? "var(--danger)" : "var(--success)", fontWeight: 700 }}>
                      {req.fine > 0 ? `₹${req.fine}` : "None"}
                    </td>
                    <td>
                      <span className={`badge ${req.status === "pending" ? "badge-warning" : req.status === "confirmed" ? "badge-success" : "badge-danger"}`}>
                        {req.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {req.status === "pending" && (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleConfirm(req._id)}>Accept Return</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(req._id)}>Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View Details Modal */}
        {viewStudent && (
          <div className="modal-overlay" onClick={() => setViewStudent(null)}>
            <div className="modal-box" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Complete Student Profile</h2>
                <button className="modal-close" onClick={() => setViewStudent(null)}>✕</button>
              </div>
              <div className="modal-body">
                <div style={{ display: "flex", gap: 24, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
                  <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--librarian-grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff" }}>
                    {viewStudent.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div>
                      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{viewStudent.name}</h2>
                      <p style={{ fontSize: 14 }}><strong>UID:</strong> {viewStudent.uid}</p>
                      <p style={{ fontSize: 14 }}><strong>Course:</strong> {viewStudent.course}</p>
                      <p style={{ fontSize: 14 }}><strong>Stream:</strong> {viewStudent.stream}</p>
                      <p style={{ fontSize: 14 }}><strong>College:</strong> {viewStudent.college}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: 14, marginTop: 30 }}><strong>Email:</strong> {viewStudent.email || "N/A"}</p>
                      <p style={{ fontSize: 14 }}><strong>Phone:</strong> {viewStudent.phone || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {detailsLoading ? <Loader /> : studentDetails && (
                  <>
                    <div className="stat-grid" style={{ gridTemplateColumns: "repeat(5, 1fr)", marginTop: 16 }}>
                      <div className="stat-card blue"><div className="stat-value">{studentDetails.active.length}</div><div className="stat-label">Currently Issued</div></div>
                      <div className="stat-card green"><div className="stat-value">{studentDetails.returned.length}</div><div className="stat-label">Books Returned</div></div>
                      <div className="stat-card purple"><div className="stat-value">{studentDetails.lateCount}</div><div className="stat-label">Late Returns</div></div>
                      <div className="stat-card orange"><div className="stat-value">₹{studentDetails.currentFine}</div><div className="stat-label">Current Fine</div></div>
                      <div className="stat-card red"><div className="stat-value">{studentDetails.pendingReqCount}</div><div className="stat-label">Pending Req</div></div>
                    </div>

                    <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 24, marginBottom: 12 }}>Borrow History</h3>
                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr><th>Book</th><th>Issue Date</th><th>Due Date</th><th>Return Date</th><th>Status</th><th>Fine</th></tr>
                        </thead>
                        <tbody>
                          {studentDetails.history.map(h => (
                            <tr key={h._id}>
                              <td style={{ fontWeight: 600 }}>{h.bookId?.title}</td>
                              <td style={{ fontSize: 13 }}>{new Date(h.issueDate).toLocaleDateString("en-IN")}</td>
                              <td style={{ fontSize: 13 }}>{new Date(h.dueDate).toLocaleDateString("en-IN")}</td>
                              <td style={{ fontSize: 13, color: h.returnDate ? "var(--success)" : "var(--text-muted)" }}>{h.returnDate ? new Date(h.returnDate).toLocaleDateString("en-IN") : "—"}</td>
                              <td><span className={`badge ${h.status === "returned" ? "badge-success" : h.status === "overdue" ? "badge-danger" : "badge-info"}`}>{h.status}</span></td>
                              <td style={{ color: "var(--danger)", fontWeight: 700 }}>{h.fine > 0 ? `₹${h.fine}` : "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianReturnRequests;
