import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../../services/authService";
import { useApp } from "../../context/AppContext";
import "./Login.css"; // Reuse login styles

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

const StudentRegister = () => {
  const navigate = useNavigate();
  const { login } = useApp();
  const [form, setForm] = useState({
    name: "", uid: "", email: "", phone: "",
    course: "", stream: "", college: "", pin: "", confirmPin: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.uid || !form.email || !form.phone || !form.course || !form.stream || !form.college || !form.pin) {
      setError("Please fill all required fields");
      return;
    }

    if (!/^\d{4}$/.test(form.pin)) {
      setError("Library PIN must be exactly 4 digits containing numbers only");
      return;
    }

    if (form.pin !== form.confirmPin) {
      setError("Confirm PIN does not match");
      return;
    }

    try {
      setLoading(true);
      const res = await authService.studentRegister(form);
      const { token, role, ...user } = res.data.data;
      login(token, role, user);
      navigate("/student/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page login-student">
      <div className="login-bg">
        <div className="login-orb orb-s1" />
        <div className="login-orb orb-s2" />
      </div>

      <div className="login-card" style={{ maxWidth: 600 }}>
        {/* Back */}
        <button className="login-back" onClick={() => navigate("/")}>
          <span className="material-icons-round" style={{ fontSize: 16 }}>arrow_back</span>
          Back
        </button>

        {/* Header */}
        <div className="login-header">
          <div className="login-icon icon-student">👨‍🎓</div>
          <h1 className="login-title">Student Registration</h1>
          <p className="login-subtitle">Create your library account</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-error">
              <span className="material-icons-round" style={{ fontSize: 16 }}>error</span>
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">person</span>
                <input className="form-control" style={{ paddingLeft: 42 }} placeholder="John Doe" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">University UID</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">badge</span>
                <input className="form-control" style={{ paddingLeft: 42 }} placeholder="25MCA10396" value={form.uid} onChange={(e) => setForm(p => ({ ...p, uid: e.target.value }))} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">email</span>
                <input className="form-control" style={{ paddingLeft: 42 }} type="email" placeholder="student@college.edu" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">phone</span>
                <input className="form-control" style={{ paddingLeft: 42 }} placeholder="9876543210" value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">College</label>
            <div className="login-input-wrap">
              <span className="material-icons-round login-field-icon">school</span>
              <input className="form-control" style={{ paddingLeft: 42 }} placeholder="Chandigarh University" value={form.college} onChange={(e) => setForm(p => ({ ...p, college: e.target.value }))} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Course</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">menu_book</span>
                <select className="form-control" style={{ paddingLeft: 42 }} value={form.course} onChange={(e) => setForm(p => ({ ...p, course: e.target.value }))}>
                  <option value="">Select Course</option>
                  {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Stream</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">science</span>
                <select className="form-control" style={{ paddingLeft: 42 }} value={form.stream} onChange={(e) => setForm(p => ({ ...p, stream: e.target.value }))}>
                  <option value="">Select Stream</option>
                  {STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label">Library PIN</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">lock</span>
                <input className="form-control" style={{ paddingLeft: 42 }} type="password" placeholder="Enter 4-digit Library PIN" value={form.pin} onChange={(e) => setForm(p => ({ ...p, pin: e.target.value }))} maxLength={4} />
              </div>
              <small style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4, display: "block" }}>Library PIN must be exactly 4 digits.</small>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Library PIN</label>
              <div className="login-input-wrap">
                <span className="material-icons-round login-field-icon">lock</span>
                <input className="form-control" style={{ paddingLeft: 42 }} type="password" placeholder="Confirm 4-digit PIN" value={form.confirmPin} onChange={(e) => setForm(p => ({ ...p, confirmPin: e.target.value }))} maxLength={4} />
              </div>
            </div>
          </div>

          <button id="student-register-btn" className="btn btn-student btn-lg" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
            {loading ? (
              <>
                <div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Registering...
              </>
            ) : (
              <>
                <span className="material-icons-round">how_to_reg</span>
                Register
              </>
            )}
          </button>
          
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 14 }}>
            Already have an account? <Link to="/student/login" style={{ color: "var(--student)", fontWeight: 600 }}>Login Here</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentRegister;
