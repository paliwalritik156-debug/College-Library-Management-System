const express = require("express");
const router = express.Router();
const {
  importBooks,
  getAllBooks,
  searchBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// NOTE: /search must be declared BEFORE /:id to avoid conflict
router.post("/import", protect, authorize("librarian"), importBooks);
router.get("/search", protect, searchBooks);
router.get("/", protect, getAllBooks);
router.get("/:id", protect, getBookById);
router.post("/", protect, authorize("librarian"), createBook);
router.put("/:id", protect, authorize("librarian"), updateBook);
router.delete("/:id", protect, authorize("librarian"), deleteBook);

module.exports = router;