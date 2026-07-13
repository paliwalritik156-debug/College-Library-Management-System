const express = require("express");
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// All student CRUD operations are performed by librarian
router.post("/", protect, authorize("librarian"), createStudent);
router.get("/", protect, authorize("librarian"), getAllStudents);
router.get("/:id", protect, authorize("librarian"), getStudentById);
router.put("/:id", protect, authorize("librarian"), updateStudent);
router.delete("/:id", protect, authorize("librarian"), deleteStudent);

module.exports = router;