import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import DashboardCard from "../../components/DashboardCard";
import Loader from "../../components/Loader";
import { dashboardService } from "../../services/dashboardService";
import { issueRequestService, returnRequestService } from "../../services/issueService";

const LibrarianDashboard = () => {
  const [data, setData] = useState(null);
  const [pendingIssues, setPendingIssues] = useState(0);
  const [pendingReturns, setPendingReturns] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [dashRes, issueReq, returnReq] = await Promise.all([
          dashboardService.getAdminDashboard(),
          issueRequestService.getAll({ status: "pending" }),
          returnRequestService.getAll({ status: "pending" }),
        ]);
        setData(dashRes.data.data);
        setPendingIssues(issueReq.data.count);
        setPendingReturns(returnReq.data.count);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const statCards = [
    { label: "Total Books", value: data?.totalBooks, icon: "📚", color: "blue" },
    { label: "Available", value: data?.availableBooks, icon: "✅", color: "green" },
    { label: "Issued", value: data?.issuedBooks, icon: "📋", color: "purple" },
    { label: "Total Students", value: data?.totalStudents, icon: "👨‍🎓", color: "teal" },
    { label: "Issue Requests", value: pendingIssues, icon: "📨", color: "orange" },
    { label: "Return Requests", value: pendingReturns, icon: "↩️", color: "cyan" },
    { label: "Overdue Books", value: data?.overdueBooks, icon: "⚠️", color: "red" },
    { label: "Total Fine Collected", value: `₹${data?.totalFine}`, icon: "💰", color: "pink" },
  ];

  return (
    <Layout type="librarian" userName="Librarian">
      <div className="page-container">
        <div className="page-header" style={{ marginBottom: 32 }}>
          <div>
            <h1 className="page-title">📊 Overview</h1>
            <p className="page-subtitle">Here's what's happening in your library today.</p>
          </div>
        </div>

        {loading ? (
          <Loader text="Loading dashboard data..." />
        ) : (
          <>
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20 }}>
              {statCards.map((c) => (
                <DashboardCard key={c.label} {...c} />
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginTop: 28 }}>
              <div className="card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Activity (Sample)</h3>
                <div className="empty-state" style={{ padding: 40 }}>
                  <div className="empty-state-icon" style={{ fontSize: 32 }}>📈</div>
                  <h3 style={{ fontSize: 14 }}>Activity Feed</h3>
                  <p style={{ fontSize: 12 }}>Activity logging will be implemented in the next phase.</p>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { label: "Add New Book", icon: "add_circle", color: "var(--librarian-primary)" },
                    { label: "Register Student", icon: "person_add", color: "var(--success)" },
                    { label: "View Reports", icon: "assessment", color: "var(--warning)" },
                  ].map((a) => (
                    <button key={a.label} className="btn btn-ghost" style={{ justifyContent: "flex-start", padding: 12 }}>
                      <span className="material-icons-round" style={{ color: a.color }}>{a.icon}</span>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianDashboard;
