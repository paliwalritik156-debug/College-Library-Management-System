const express = require("express");
const router = express.Router();
const {
  issueBook,
  returnBook,
  getAllIssues,
  getIssueById,
  getIssuesByStudent,
} = require("../controllers/issueController");

const { protect } = require("../middleware/authMiddleware");

// NOTE: specific sub-routes must come before parameterized routes
router.post("/", protect, issueBook);
router.put("/return/:id", protect, returnBook);
router.get("/student/:studentId", protect, getIssuesByStudent);
router.get("/", protect, getAllIssues);
router.get("/:id", protect, getIssueById);

module.exports = router;