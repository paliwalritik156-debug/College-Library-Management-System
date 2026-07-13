import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import StudentCard from "../../components/StudentCard";
import Loader from "../../components/Loader";
import { studentService } from "../../services/studentService";
import { issueService } from "../../services/issueService";
import { useToast } from "../../hooks/useToast";

const initialForm = { name: "", uid: "", email: "", phone: "", course: "", stream: "", college: "", pin: "" };
const COURSES = ["MCA", "BCA", "B.Tech", "M.Tech", "MBA", "B.Sc", "M.Sc"];
const STREAMS = [
  "Artificial Intelligence & Machine Learning",
  "Data Science",
  "Cyber Security",
  "Cloud Computing",
  "Computer Science",
  "Information Technology",
  "Software Engineering",
];

const LibrarianStudents = () => {
  const { showToast, ToastEl } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [viewStudent, setViewStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchStudents = useCallback(async (page = 1, term = "") => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (term) params.search = term;
      const res = await studentService.getAll(params);
      setStudents(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchStudents(1, search), 400);
    return () => clearTimeout(delay);
  }, [search, fetchStudents]);

  const handleSave = async () => {
    if (!form.name || !form.uid || !form.email || !form.course || !form.stream || !form.college) {
      return showToast("Please fill all required fields", "error");
    }
    setSaving(true);
    try {
      if (editStudent) {
        await studentService.update(editStudent._id, form);
        showToast("Student updated successfully", "success");
      } else {
        await studentService.create(form);
        showToast("Student added successfully", "success");
      }
      setShowModal(false);
      fetchStudents(pagination.page, search);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student permanently?")) return;
    try {
      await studentService.delete(id);
      showToast("Student deleted", "success");
      fetchStudents(pagination.page, search);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const openStudentDetails = async (student) => {
    setViewStudent(student);
    setDetailsLoading(true);
    try {
      const res = await issueService.getByStudent(student._id);
      const issues = res.data.data;
      const active = issues.filter(i => i.status !== "returned");
      const returned = issues.filter(i => i.status === "returned");
      const fine = active.reduce((acc, curr) => acc + (curr.fine || 0), 0);
      setStudentDetails({ history: issues, active, returned, currentFine: fine });
    } catch (e) {
      showToast("Failed to load student details", "error");
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <Layout type="librarian" userName="Librarian">
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">👨‍🎓 Manage Students</h1>
            <p className="page-subtitle">{pagination.total} registered students</p>
          </div>
          <button className="btn btn-success" onClick={() => { setEditStudent(null); setForm(initialForm); setShowModal(true); }}>
            <span className="material-icons-round">person_add</span> Register Student
          </button>
        </div>

        <div className="search-wrap" style={{ marginBottom: 24 }}>
          <span className="material-icons-round search-icon">search</span>
          <input className="form-control" placeholder="Search by name, uid, email, stream..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {loading ? <Loader /> : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No students found</h3>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
            {students.map((student) => (
              <StudentCard key={student._id} student={student} onClick={openStudentDetails} onEdit={(s) => { setEditStudent(s); setForm(s); setShowModal(true); }} onDelete={() => handleDelete(student._id)} />
            ))}
          </div>
        )}

        {/* Form Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{editStudent ? "Edit Student" : "Register Student"}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" name="name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">University UID *</label>
                    <input className="form-control" name="uid" value={form.uid} onChange={(e) => setForm({...form, uid: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input className="form-control" type="email" name="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" name="phone" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Course *</label>
                    <select className="form-control" name="course" value={form.course} onChange={(e) => setForm({...form, course: e.target.value})}>
                      <option value="">Select</option>
                      {COURSES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stream *</label>
                    <select className="form-control" name="stream" value={form.stream} onChange={(e) => setForm({...form, stream: e.target.value})}>
                      <option value="">Select</option>
                      {STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">College *</label>
                  <input className="form-control" name="college" placeholder="Chandigarh University" value={form.college} onChange={(e) => setForm({...form, college: e.target.value})} />
                </div>
                {!editStudent && (
                  <div className="form-group">
                    <label className="form-label">Library PIN (Optional)</label>
                    <input className="form-control" name="pin" type="password" maxLength={4} placeholder="Default: 1234" value={form.pin} onChange={(e) => setForm({...form, pin: e.target.value})} />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-librarian" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
              </div>
            </div>
          </div>
        )}

        {/* View Details Modal */}
        {viewStudent && (
          <div className="modal-overlay" onClick={() => setViewStudent(null)}>
            <div className="modal-box" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Student Details</h2>
                <button className="modal-close" onClick={() => setViewStudent(null)}>✕</button>
              </div>
              <div className="modal-body">
                <div style={{ display: "flex", gap: 24, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
                  <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--student-grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff" }}>
                    {viewStudent.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 800 }}>{viewStudent.name}</h2>
                    <p style={{ color: "var(--accent-2)" }}>{viewStudent.uid} · {viewStudent.course} ({viewStudent.stream})</p>
                    <p style={{ fontSize: 13, color: "var(--text-muted)" }}>{viewStudent.email} | {viewStudent.college}</p>
                  </div>
                </div>

                {detailsLoading ? <Loader /> : studentDetails && (
                  <>
                    <div className="stat-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: 10 }}>
                      <div className="stat-card blue"><div className="stat-value" style={{ fontSize: 24 }}>{studentDetails.active.length}</div><div className="stat-label">Active Issued</div></div>
                      <div className="stat-card green"><div className="stat-value" style={{ fontSize: 24 }}>{studentDetails.returned.length}</div><div className="stat-label">Returned</div></div>
                      <div className="stat-card orange"><div className="stat-value" style={{ fontSize: 24 }}>₹{studentDetails.currentFine}</div><div className="stat-label">Current Fine</div></div>
                      <div className="stat-card purple"><div className="stat-value" style={{ fontSize: 24 }}>{studentDetails.history.length}</div><div className="stat-label">Total History</div></div>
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

export default LibrarianStudents;
