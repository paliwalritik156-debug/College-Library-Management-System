const express = require("express");
const router = express.Router();
const {
  createIssueRequest,
  getAllIssueRequests,
  getStudentIssueRequests,
  approveIssueRequest,
  rejectIssueRequest,
  cancelIssueRequest,
} = require("../controllers/issueRequestController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/", protect, authorize("student"), createIssueRequest);
router.get("/", protect, authorize("librarian"), getAllIssueRequests);
router.get("/student/:studentId", protect, getStudentIssueRequests);
router.put("/:id/approve", protect, authorize("librarian"), approveIssueRequest);
router.put("/:id/reject", protect, authorize("librarian"), rejectIssueRequest);
router.put("/:id/cancel", protect, authorize("student"), cancelIssueRequest);

module.exports = router;
