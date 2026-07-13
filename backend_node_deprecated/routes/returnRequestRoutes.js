const express = require("express");
const router = express.Router();
const {
  createReturnRequest,
  getAllReturnRequests,
  getStudentReturnRequests,
  confirmReturnRequest,
  rejectReturnRequest,
} = require("../controllers/returnRequestController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/", protect, authorize("student"), createReturnRequest);
router.get("/", protect, authorize("librarian"), getAllReturnRequests);
router.get("/student/:studentId", protect, getStudentReturnRequests);
router.put("/:id/confirm", protect, authorize("librarian"), confirmReturnRequest);
router.put("/:id/reject", protect, authorize("librarian"), rejectReturnRequest);

module.exports = router;
