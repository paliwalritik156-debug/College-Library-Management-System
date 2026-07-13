import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";
import { useApp } from "../../context/AppContext";
import "./Login.css";

const LibrarianLogin = () => {
  const navigate = useNavigate();
  const { login } = useApp();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password.trim()) {
      setError("Please enter your Email and Password");
      return;
    }

    try {
      setLoading(true);
      const res = await authService.librarianLogin({ email: form.email, password: form.password });
      const { token, role, ...user } = res.data.data;
      login(token, role, user);
      navigate("/librarian/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page login-librarian">
      <div className="login-bg">
        <div className="login-orb orb-l1" />
        <div className="login-orb orb-l2" />
      </div>

      <div className="login-card">
        <button className="login-back" onClick={() => navigate("/")}>
          <span className="material-icons-round" style={{ fontSize: 16 }}>arrow_back</span>
          Back
        </button>

        <div className="login-header">
          <div className="login-icon icon-librarian">👨‍💼</div>
          <h1 className="login-title">Librarian Portal</h1>
          <p className="login-subtitle">Sign in to manage the library</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-error">
              <span className="material-icons-round" style={{ fontSize: 16 }}>error</span>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="login-input-wrap">
              <span className="material-icons-round login-field-icon">email</span>
              <input
                id="librarian-email"
                className="form-control"
                style={{ paddingLeft: 42 }}
                type="email"
                placeholder="admin@library.com"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label">Password</label>
            <div className="login-input-wrap">
              <span className="material-icons-round login-field-icon">lock</span>
              <input
                id="librarian-password"
                className="form-control"
                style={{ paddingLeft: 42 }}
                type="password"
                placeholder="Enter password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              />
            </div>
          </div>

          <button id="librarian-login-btn" className="btn btn-librarian btn-lg" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 24 }}>
            {loading ? (
              <>
                <div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Signing In...
              </>
            ) : (
              <>
                <span className="material-icons-round">login</span>
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="login-note" style={{ marginTop: 24 }}>
          🔒 Authentication Secured by JWT
        </div>
      </div>
    </div>
  );
};

export default LibrarianLogin;
