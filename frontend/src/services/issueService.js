import api from "./api";

export const issueService = {
  getAll: (params = {}) => api.get("/issues", { params }),
  getById: (id) => api.get(`/issues/${id}`),
  getByStudent: (studentId) => api.get(`/issues/student/${studentId}`),
  issueBook: (data) => api.post("/issues", data),
  returnBook: (id, data = {}) => api.put(`/issues/return/${id}`, data),
};

export const issueRequestService = {
  create: (data) => api.post("/issue-requests", data),
  getAll: (params = {}) => api.get("/issue-requests", { params }),
  getByStudent: (studentId) => api.get(`/issue-requests/student/${studentId}`),
  approve: (id) => api.put(`/issue-requests/approve/${id}`),
  reject: (id, remarks) => api.put(`/issue-requests/reject/${id}`, { remarks }),
  cancel: (id) => api.put(`/issue-requests/${id}/cancel`),
};

export const returnRequestService = {
  create: (data) => api.post("/return-requests", data),
  getAll: (params = {}) => api.get("/return-requests", { params }),
  getByStudent: (studentId) => api.get(`/return-requests/student/${studentId}`),
  confirm: (id, remarks) => api.put(`/return-requests/confirm/${id}`, { remarks }),
  reject: (id, remarks) => api.put(`/return-requests/reject/${id}`, { remarks }),
};
