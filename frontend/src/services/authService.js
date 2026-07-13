import api from "./api";

export const authService = {
  studentLogin: (data) => api.post("/auth/student/login", data),
  studentRegister: (data) => api.post("/auth/student/register", data),
  librarianLogin: (data) => api.post("/auth/librarian/login", data),
  getCurrentUser: () => api.get("/auth/me"),
};
