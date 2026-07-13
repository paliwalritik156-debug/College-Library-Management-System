const Book = require("../models/Book");
const { importBooksFromOpenLibrary } = require("../services/openLibraryService");

// POST /api/books/import
const importBooks = async (req, res) => {
  try {
    const { query = "computer", limit = 100 } = req.body;
    const result = await importBooksFromOpenLibrary(query, Math.min(limit, 200));
    res.status(200).json({
      success: true,
      message: `Import completed. ${result.imported} books added, ${result.skipped} skipped.`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/books
const getAllBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.category) {
      filter.category = { $regex: req.query.category, $options: "i" };
    }
    if (req.query.language) {
      filter.language = { $regex: req.query.language, $options: "i" };
    }
    if (req.query.available === "true") {
      filter.availableCopies = { $gt: 0 };
    }

    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: books,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/books/search
const searchBooks = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === "") {
      return res.status(400).json({ success: false, message: "Search query is required" });
    }

    const books = await Book.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } },
        { isbn: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
        { publisher: { $regex: q, $options: "i" } },
      ],
    }).limit(50);

    res.status(200).json({ success: true, data: books, count: books.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/books/:id
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/books
const createBook = async (req, res) => {
  try {
    const {
      title, author, isbn, publisher, publishYear,
      category, language, coverImage, description,
      totalCopies, availableCopies,
    } = req.body;

    if (!title || !author || !totalCopies) {
      return res.status(400).json({
        success: false,
        message: "Title, author, and totalCopies are required",
      });
    }

    // Check duplicate ISBN
    if (isbn) {
      const existing = await Book.findOne({ isbn });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "A book with this ISBN already exists",
        });
      }
    }

    const book = await Book.create({
      title, author, isbn, publisher, publishYear,
      category, language, coverImage, description,
      totalCopies,
      availableCopies: availableCopies !== undefined ? availableCopies : totalCopies,
    });

    res.status(201).json({ success: true, data: book, message: "Book created successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: updatedBook, message: "Book updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    await Book.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  importBooks,
  getAllBooks,
  searchBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};