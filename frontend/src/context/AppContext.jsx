import { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load session on startup
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      if (token && role) {
        try {
          const res = await authService.getCurrentUser();
          setCurrentUser(res.data.data);
          setCurrentRole(role);
          setIsAuthenticated(true);
        } catch (error) {
          console.error("Session expired or invalid token", error);
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("user");
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = (token, role, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("user", JSON.stringify(user));
    setCurrentUser(user);
    setCurrentRole(role);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setCurrentRole(null);
    setIsAuthenticated(false);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated,
        loading,
        login,
        logout,
        activeStudent: currentRole === "student" ? currentUser : null,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
