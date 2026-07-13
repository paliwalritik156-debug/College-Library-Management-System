const Student = require("../models/Student");
const Admin = require("../models/Admin");
const generateToken = require("../utils/generateToken");
const bcrypt = require("bcryptjs");

// @desc    Register a new student
// @route   POST /api/auth/student/register
// @access  Public
const registerStudent = async (req, res) => {
  try {
    const { name, uid, email, phone, course, stream, college, pin } = req.body;

    if (!name || !uid || !email || !phone || !course || !stream || !college || !pin) {
      return res.status(400).json({ success: false, message: "Please provide all required fields" });
    }

    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).json({ success: false, message: "PIN must be exactly 4 digits" });
    }

    const studentExists = await Student.findOne({ $or: [{ email }, { uid }] });
    if (studentExists) {
      return res.status(400).json({ success: false, message: "Student with this email or UID already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash(pin, salt);

    const student = await Student.create({
      name,
      uid,
      email,
      phone,
      course,
      stream,
      college,
      pin: hashedPin,
    });

    if (student) {
      res.status(201).json({
        success: true,
        data: {
          _id: student._id,
          name: student.name,
          email: student.email,
          uid: student.uid,
          role: student.role,
          token: generateToken(student._id, student.role),
        },
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid student data" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth student & get token
// @route   POST /api/auth/student/login
// @access  Public
const loginStudent = async (req, res) => {
  try {
    const { uid, pin } = req.body;

    if (!uid || !pin) {
      return res.status(400).json({ success: false, message: "Please provide UID and PIN" });
    }

    const student = await Student.findOne({ uid });

    if (student && (await student.matchPin(pin))) {
      res.json({
        success: true,
        data: {
          _id: student._id,
          name: student.name,
          email: student.email,
          uid: student.uid,
          course: student.course,
          stream: student.stream,
          college: student.college,
          role: student.role,
          token: generateToken(student._id, student.role),
        },
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid UID or PIN" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Register a new librarian
// @route   POST /api/auth/librarian/register
// @access  Public
const registerLibrarian = async (req, res) => {
  return res.status(403).json({ success: false, message: "Librarian registration is disabled." });
};

// @desc    Auth librarian & get token
// @route   POST /api/auth/librarian/login
// @access  Public
const loginLibrarian = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
      res.json({
        success: true,
        data: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          token: generateToken(admin._id, admin.role),
        },
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
  try {
    if (req.user.role === "student") {
      const student = await Student.findById(req.user._id).select("-pin");
      if (student) {
        return res.json({ success: true, data: student });
      }
    } else if (req.user.role === "librarian") {
      const admin = await Admin.findById(req.user._id).select("-password");
      if (admin) {
        return res.json({ success: true, data: admin });
      }
    }
    res.status(404).json({ success: false, message: "User not found" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerStudent,
  loginStudent,
  registerLibrarian,
  loginLibrarian,
  getCurrentUser,
};
