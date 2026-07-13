import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";

// Pages
import LandingPage from "./pages/LandingPage";

// Student
import StudentLogin from "./pages/student/StudentLogin";
import StudentRegister from "./pages/student/StudentRegister";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentSearch from "./pages/student/StudentSearch";
import StudentIssuedBooks from "./pages/student/StudentIssuedBooks";
import StudentReturnRequest from "./pages/student/StudentReturnRequest";
import StudentFines from "./pages/student/StudentFines";
import StudentHistory from "./pages/student/StudentHistory";
import StudentProfile from "./pages/student/StudentProfile";

// Librarian
import LibrarianLogin from "./pages/librarian/LibrarianLogin";
import LibrarianDashboard from "./pages/librarian/LibrarianDashboard";
import LibrarianBooks from "./pages/librarian/LibrarianBooks";
import LibrarianAddBook from "./pages/librarian/LibrarianAddBook";
import LibrarianStudents from "./pages/librarian/LibrarianStudents";
import LibrarianIssueRequests from "./pages/librarian/LibrarianIssueRequests";
import LibrarianIssuedBooks from "./pages/librarian/LibrarianIssuedBooks";
import LibrarianReturnRequests from "./pages/librarian/LibrarianReturnRequests";
import LibrarianOverdue from "./pages/librarian/LibrarianOverdue";
import LibrarianFines from "./pages/librarian/LibrarianFines";

const ProtectedRoute = ({ portal, children }) => {
  const { isAuthenticated, currentRole, loading } = useApp();
  
  if (loading) return null;

  if (!isAuthenticated || currentRole !== portal) {
    return <Navigate to={`/${portal}/login`} replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      
      {/* Student Portal */}
      <Route path="/student/login" element={<StudentLogin />} />
      <Route path="/student/register" element={<StudentRegister />} />
      <Route path="/student/dashboard" element={<ProtectedRoute portal="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/search" element={<ProtectedRoute portal="student"><StudentSearch /></ProtectedRoute>} />
      <Route path="/student/my-books" element={<ProtectedRoute portal="student"><StudentIssuedBooks /></ProtectedRoute>} />
      <Route path="/student/return-request" element={<ProtectedRoute portal="student"><StudentReturnRequest /></ProtectedRoute>} />
      <Route path="/student/fines" element={<ProtectedRoute portal="student"><StudentFines /></ProtectedRoute>} />
      <Route path="/student/history" element={<ProtectedRoute portal="student"><StudentHistory /></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute portal="student"><StudentProfile /></ProtectedRoute>} />

      {/* Librarian Portal */}
      <Route path="/librarian/login" element={<LibrarianLogin />} />
      <Route path="/librarian/dashboard" element={<ProtectedRoute portal="librarian"><LibrarianDashboard /></ProtectedRoute>} />
      <Route path="/librarian/books" element={<ProtectedRoute portal="librarian"><LibrarianBooks /></ProtectedRoute>} />
      <Route path="/librarian/books/add" element={<ProtectedRoute portal="librarian"><LibrarianAddBook /></ProtectedRoute>} />
      <Route path="/librarian/books/edit/:id" element={<ProtectedRoute portal="librarian"><LibrarianAddBook /></ProtectedRoute>} />
      <Route path="/librarian/students" element={<ProtectedRoute portal="librarian"><LibrarianStudents /></ProtectedRoute>} />
      <Route path="/librarian/issue-requests" element={<ProtectedRoute portal="librarian"><LibrarianIssueRequests /></ProtectedRoute>} />
      <Route path="/librarian/issued-books" element={<ProtectedRoute portal="librarian"><LibrarianIssuedBooks /></ProtectedRoute>} />
      <Route path="/librarian/return-requests" element={<ProtectedRoute portal="librarian"><LibrarianReturnRequests /></ProtectedRoute>} />
      <Route path="/librarian/overdue" element={<ProtectedRoute portal="librarian"><LibrarianOverdue /></ProtectedRoute>} />
      <Route path="/librarian/fines" element={<ProtectedRoute portal="librarian"><LibrarianFines /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
};

export default App;