const express = require("express");
const router = express.Router();
const {
  registerStudent,
  loginStudent,
  registerLibrarian,
  loginLibrarian,
  getCurrentUser,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/student/register", registerStudent);
router.post("/student/login", loginStudent);
router.post("/librarian/register", registerLibrarian);
router.post("/librarian/login", loginLibrarian);
router.get("/me", protect, getCurrentUser);

module.exports = router;
