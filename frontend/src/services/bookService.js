import api from "./api";

export const bookService = {
  getAll: (params = {}) => api.get("/books", { params }),
  search: (q) => api.get("/books/search", { params: { q } }),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post("/books", data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`),
  importBooks: (query = "computer", limit = 100) =>
    api.post("/books/import", { query, limit }),
};
