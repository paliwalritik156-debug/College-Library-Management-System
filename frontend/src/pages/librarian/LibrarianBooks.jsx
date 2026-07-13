import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import BookCard from "../../components/BookCard";
import Loader from "../../components/Loader";
import { bookService } from "../../services/bookService";
import { useToast } from "../../hooks/useToast";

const CATEGORIES = ["All", "Computer Science", "Mathematics", "Physics", "Literature", "History", "Biology", "Engineering", "General"];

const LibrarianBooks = () => {
  const navigate = useNavigate();
  const { showToast, ToastEl } = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [importing, setImporting] = useState(false);

  const fetchBooks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (category !== "All") params.category = category;
      const res = await bookService.getAll(params);
      setBooks(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [category]);

  const handleSearch = async (q) => {
    setSearch(q);
    if (!q.trim()) return fetchBooks(1);
    setLoading(true);
    try {
      const res = await bookService.search(q);
      setBooks(res.data.data);
      setPagination({ page: 1, pages: 1, total: res.data.count });
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(1); }, [fetchBooks]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    try {
      await bookService.delete(id);
      showToast("Book deleted successfully", "success");
      fetchBooks(pagination.page);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await bookService.importBooks("computer", 100);
      const { imported, skipped } = res.data.data;
      showToast(`Import done: ${imported} added, ${skipped} skipped`, "success");
      fetchBooks(1);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setImporting(false);
    }
  };

  return (
    <Layout type="librarian" userName="Librarian">
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">📚 Manage Catalog</h1>
            <p className="page-subtitle">{pagination.total} total books in the system</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-ghost" onClick={handleImport} disabled={importing}>
              <span className="material-icons-round">cloud_download</span>
              {importing ? "Importing..." : "Import from Open Library"}
            </button>
            <button className="btn btn-librarian" onClick={() => navigate("/librarian/books/add")}>
              <span className="material-icons-round">add</span> Add New Book
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <div className="search-wrap" style={{ flex: 1, minWidth: 240 }}>
            <span className="material-icons-round search-icon">search</span>
            <input
              className="form-control"
              placeholder="Search by title, author, ISBN..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
          <select className="form-control" style={{ width: 200 }} value={category} onChange={(e) => { setCategory(e.target.value); setSearch(""); }}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <Loader />
        ) : books.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No books found</h3>
            <p>Try a different search or add a new book.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 18 }}>
            {books.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                mode="librarian"
                onEdit={() => navigate(`/librarian/books/edit/${book._id}`)}
                onDelete={() => handleDelete(book._id)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 28 }}>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchBooks(pagination.page - 1)}>◀ Prev</button>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`btn btn-sm ${p === pagination.page ? "btn-librarian" : "btn-ghost"}`} onClick={() => fetchBooks(p)}>{p}</button>
            ))}
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchBooks(pagination.page + 1)}>Next ▶</button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LibrarianBooks;
