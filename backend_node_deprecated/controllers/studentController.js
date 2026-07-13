const Student = require("../models/Student");
const IssueBook = require("../models/IssueBook");
const bcrypt = require("bcryptjs");

// POST /api/students
const createStudent = async (req, res) => {
  try {
    const { name, uid, email, phone, course, stream, college, pin } = req.body;

    if (!name || !uid || !email || !course || !stream || !college) {
      return res.status(400).json({
        success: false,
        message: "Name, uid, email, course, stream, and college are required",
      });
    }

    // Check duplicates
    const existing = await Student.findOne({
      $or: [{ uid }, { email }],
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          existing.uid === uid
            ? "A student with this UID already exists"
            : "A student with this email already exists",
      });
    }

    const defaultPin = pin || "1234";
    if (!/^\d{4}$/.test(defaultPin)) {
      return res.status(400).json({ success: false, message: "PIN must be exactly 4 digits" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash(defaultPin, salt);

    const student = await Student.create({
      name, uid, email, phone, course, stream, college, pin: hashedPin,
    });

    res.status(201).json({
      success: true,
      data: student,
      message: "Student registered successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/students
const getAllStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.course) {
      filter.course = { $regex: req.query.course, $options: "i" };
    }
    if (req.query.stream) {
      filter.stream = { $regex: req.query.stream, $options: "i" };
    }
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { uid: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { stream: { $regex: req.query.search, $options: "i" } },
        { course: { $regex: req.query.search, $options: "i" } },
        { college: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: students,
      pagination: { total, page, pages: Math.ceil(total / limit), limit },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate({
      path: "issuedBooks",
      populate: [{ path: "bookId", model: "Book" }],
    });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // If uid is being updated, check for duplicates
    if (req.body.uid && req.body.uid !== student.uid) {
      const existing = await Student.findOne({ uid: req.body.uid });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "A student with this UID already exists",
        });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updatedStudent,
      message: "Student updated successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Check if student has active issued books
    const activeIssues = await IssueBook.countDocuments({
      studentId: req.params.id,
      status: { $in: ["issued", "overdue"] },
    });

    if (activeIssues > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete student. They have ${activeIssues} active book(s) issued. Please return them first.`,
      });
    }

    await Student.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};