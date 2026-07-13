import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../components/Layout";
import { bookService } from "../../services/bookService";
import { useToast } from "../../hooks/useToast";

const CATEGORIES = ["Computer Science", "Mathematics", "Physics", "Literature", "History", "Biology", "Engineering", "General"];

const initialForm = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  publishYear: "",
  category: "General",
  totalCopies: 1,
  coverImage: "",
  description: "",
};

const LibrarianAddBook = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, ToastEl } = useToast();
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      bookService.getById(id).then((res) => setForm(res.data.data)).catch((e) => showToast(e.message, "error"));
    }
  }, [id]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (id) {
        await bookService.update(id, form);
        showToast("✅ Book updated successfully", "success");
      } else {
        await bookService.create(form);
        showToast("✅ Book added successfully", "success");
        setForm(initialForm);
      }
      setTimeout(() => navigate("/librarian/books"), 1500);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout type="librarian" userName="Librarian">
      {ToastEl}
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">{id ? "✏️ Edit Book" : "➕ Add New Book"}</h1>
            <p className="page-subtitle">Enter the book details below</p>
          </div>
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
        </div>

        <div className="card" style={{ maxWidth: 800 }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Book Title *</label>
              <input className="form-control" name="title" value={form.title} onChange={handleChange} required />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Author *</label>
                <input className="form-control" name="author" value={form.author} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">ISBN *</label>
                <input className="form-control" name="isbn" value={form.isbn} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Publisher</label>
                <input className="form-control" name="publisher" value={form.publisher} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Publish Year</label>
                <input className="form-control" name="publishYear" type="number" value={form.publishYear} onChange={handleChange} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Total Copies *</label>
                <input className="form-control" name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cover Image URL</label>
              <input className="form-control" name="coverImage" value={form.coverImage} onChange={handleChange} placeholder="https://example.com/cover.jpg" />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description" value={form.description} onChange={handleChange} rows="4" />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 12 }}>
              <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
              <button type="submit" className="btn btn-librarian" disabled={saving}>
                {saving ? "Saving..." : id ? "Update Book" : "Save Book"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default LibrarianAddBook;
