import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "./Layout.css";

const Layout = ({ type = "librarian", userName, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useApp();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="layout">
      <Sidebar
        type={type}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
      />
      <main className="layout-main">
        <Navbar
          type={type}
          onMenuToggle={() => setSidebarOpen((p) => !p)}
          userName={userName}
          onLogout={handleLogout}
        />
        <div className="layout-content">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
