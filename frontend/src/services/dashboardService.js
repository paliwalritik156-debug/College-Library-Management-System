import api from "./api";

export const dashboardService = {
  getAdminDashboard: () => api.get("/dashboard/librarian"),
  getStudentDashboard: (studentId) => api.get(`/dashboard/student/${studentId}`),
};
