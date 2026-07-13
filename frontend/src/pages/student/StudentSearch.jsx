import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import BookCard from "../../components/BookCard";
import Loader from "../../components/Loader";
import { bookService } from "../../services/bookService";
import { issueRequestService, issueService, returnRequestService } from "../../services/issueService";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../hooks/useToast";

const CATEGORIES = ["All", "Computer Science", "Mathematics", "Physics", "Literature", "History", "Biology", "Engineering", "General"];

const StudentSearch = () => {
  const { activeStudent } = useApp();
  const { showToast, ToastEl } = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [requesting, setRequesting] = useState(null);
  const [activeData, setActiveData] = useState({ issued: [], issueReqs: [], returnReqs: [] });

  const fetchActiveData = useCallback(async () => {
    if (!activeStudent) return;
    try {
      const [issueRes, reqRes, retRes] = await Promise.all([
        issueService.getByStudent(activeStudent._id),
        issueRequestService.getByStudent(activeStudent._id),
        returnRequestService.getByStudent(activeStudent._id),
      ]);
      setActiveData({
        issued: issueRes.data.data.filter(i => ["issued", "overdue"].includes(i.status)).map(i => i.bookId?._id || i.bookId),
        issueReqs: reqRes.data.data.filter(r => r.status === "pending").map(r => r.bookId?._id || r.bookId),
        returnReqs: retRes.data.data.filter(r => r.status === "pending").map(r => r.bookId?._id || r.bookId),
      });
    } catch (e) {
      console.error("Failed to fetch active data", e);
    }
  }, [activeStudent]);

  const fetchBooks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20, available: "true" };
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

  useEffect(() => { 
    fetchBooks(1); 
    fetchActiveData(); 
  }, [fetchBooks, fetchActiveData]);

  const handleRequest = async (book) => {
    if (!activeStudent) {
      showToast("Please log in to request a book", "error");
      return;
    }
    setRequesting(book._id);
    try {
      await issueRequestService.create({ studentId: activeStudent._id, bookId: book._id });
      showToast(`✅ Request sent for "${book.title}"`, "success");
      fetchActiveData();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setRequesting(null);
    }
  };

  return (
    <Layout type="student" userName={activeStudent?.name}>
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">🔍 Search Books</h1>
            <p className="page-subtitle">{pagination.total} books available in the library</p>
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
          <Loader text="Loading books..." />
        ) : books.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No books found</h3>
            <p>Try a different search or category.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 18 }}>
            {books.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                mode="student"
                onRequest={requesting === book._id ? undefined : handleRequest}
                activeData={activeData}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 28 }}>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchBooks(pagination.page - 1)}>◀ Prev</button>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`btn btn-sm ${p === pagination.page ? "btn-student" : "btn-ghost"}`} onClick={() => fetchBooks(p)}>{p}</button>
            ))}
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchBooks(pagination.page + 1)}>Next ▶</button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentSearch;
