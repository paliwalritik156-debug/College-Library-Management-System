import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService } from "../../services/authService";
import { useApp } from "../../context/AppContext";
import "./Login.css";

const StudentLogin = () => {
  const navigate = useNavigate();
  const { login } = useApp();
  const [form, setForm] = useState({ uid: "", pin: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.uid.trim() || !form.pin.trim()) {
      setError("Please enter your University UID and Library PIN");
      return;
    }

    try {
      setLoading(true);
      const res = await authService.studentLogin({ uid: form.uid, pin: form.pin });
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

      <div className="login-card">
        {/* Back */}
        <button className="login-back" onClick={() => navigate("/")}>
          <span className="material-icons-round" style={{ fontSize: 16 }}>arrow_back</span>
          Back
        </button>

        {/* Header */}
        <div className="login-header">
          <div className="login-icon icon-student">👨‍🎓</div>
          <h1 className="login-title">Student Portal</h1>
          <p className="login-subtitle">Sign in to access your library account</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-error">
              <span className="material-icons-round" style={{ fontSize: 16 }}>error</span>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">University UID</label>
            <div className="login-input-wrap">
              <span className="material-icons-round login-field-icon">badge</span>
              <input
                id="student-uid"
                className="form-control"
                style={{ paddingLeft: 42 }}
                type="text"
                placeholder="25MCA10396"
                value={form.uid}
                onChange={(e) => setForm((p) => ({ ...p, uid: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label">Library PIN</label>
            <div className="login-input-wrap">
              <span className="material-icons-round login-field-icon">lock</span>
              <input
                id="student-pin"
                className="form-control"
                style={{ paddingLeft: 42 }}
                type="password"
                placeholder="Enter 4-digit Library PIN"
                value={form.pin}
                onChange={(e) => setForm((p) => ({ ...p, pin: e.target.value }))}
                maxLength={4}
              />
            </div>
            <small style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4, display: "block" }}>Library PIN must be exactly 4 digits.</small>
          </div>

          <button id="student-login-btn" className="btn btn-student btn-lg" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 24 }}>
            {loading ? (
              <>
                <div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Verifying...
              </>
            ) : (
              <>
                <span className="material-icons-round">login</span>
                Sign In
              </>
            )}
          </button>
          
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 14 }}>
            Don't have an account? <Link to="/student/register" style={{ color: "var(--student)", fontWeight: 600 }}>Register Here</Link>
          </div>
        </form>

        <div className="login-note" style={{ marginTop: 24 }}>
          🔒 Authentication Secured by JWT
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
