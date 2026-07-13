import Layout from "../../components/Layout";
import { useApp } from "../../context/AppContext";

const StudentProfile = () => {
  const { activeStudent, setActiveStudent, setPortal } = useApp();

  const handleLogout = () => {
    setActiveStudent(null);
    setPortal(null);
    window.location.href = "/";
  };

  return (
    <Layout type="student" userName={activeStudent?.name}>
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">👤 My Profile</h1>
            <p className="page-subtitle">Manage your account details</p>
          </div>
        </div>

        {!activeStudent ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>Please log in</h3>
            <p>You must be logged in to view your profile.</p>
          </div>
        ) : (
          <div className="card" style={{ maxWidth: 600, margin: "0 auto", padding: 32 }}>
            <div style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 32 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--student-grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#fff", boxShadow: "0 8px 24px rgba(99,102,241,0.4)" }}>
                {activeStudent.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: "var(--text-primary)" }}>{activeStudent.name}</h2>
                <div style={{ display: "inline-block", background: "var(--student-light)", color: "var(--student-primary)", padding: "4px 12px", borderRadius: "var(--r-full)", fontSize: 12, fontWeight: 700, marginTop: 4 }}>
                  Student
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {[
                { label: "University UID", value: activeStudent.uid, icon: "badge" },
                { label: "Email Address", value: activeStudent.email, icon: "email" },
                { label: "Phone Number", value: activeStudent.phone || "—", icon: "phone" },
                { label: "Course", value: activeStudent.course, icon: "menu_book" },
                { label: "Stream", value: activeStudent.stream, icon: "science" },
                { label: "College", value: activeStudent.college, icon: "school" },
              ].map((item) => (
                <div key={item.label} style={{ background: "var(--bg-input)", padding: 16, borderRadius: "var(--r-md)", border: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)", marginBottom: 4 }}>
                    <span className="material-icons-round" style={{ fontSize: 16 }}>{item.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{item.label}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{item.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 32, borderTop: "1px solid var(--border)", paddingTop: 24, display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-danger" onClick={handleLogout}>
                <span className="material-icons-round">logout</span>
                Logout from System
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentProfile;
