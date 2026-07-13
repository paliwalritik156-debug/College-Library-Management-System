const IssueBook = require("../models/IssueBook");
const Book = require("../models/Book");
const Student = require("../models/Student");
const { calculateDueDate, calculateFine, determineStatus } = require("../utils/fineCalculator");

// POST /api/issues  — Issue a book to a student
const issueBook = async (req, res) => {
  try {
    const { studentId, bookId, issueDate } = req.body;

    if (!studentId || !bookId) {
      return res.status(400).json({
        success: false,
        message: "studentId and bookId are required",
      });
    }

    // Validate student
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Validate book
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: "Book not found" });
    }

    // Check availability
    if (book.availableCopies <= 0) {
      return res.status(400).json({
        success: false,
        message: "No copies available for this book",
      });
    }

    // Prevent issuing same book twice to same student
    const alreadyIssued = await IssueBook.findOne({
      studentId,
      bookId,
      status: { $in: ["issued", "overdue"] },
    });
    if (alreadyIssued) {
      return res.status(409).json({
        success: false,
        message: "This book is already issued to this student",
      });
    }

    const issueDateObj = issueDate ? new Date(issueDate) : new Date();
    const dueDate = calculateDueDate(issueDateObj);

    // Create issue record
    const issue = await IssueBook.create({
      studentId,
      bookId,
      issueDate: issueDateObj,
      dueDate,
      status: "issued",
    });

    // Decrement available copies
    await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: -1 } });

    // Add issue to student record
    await Student.findByIdAndUpdate(studentId, {
      $push: { issuedBooks: issue._id },
    });

    const populatedIssue = await IssueBook.findById(issue._id)
      .populate("studentId", "name rollNo email")
      .populate("bookId", "title author isbn coverImage");

    res.status(201).json({
      success: true,
      data: populatedIssue,
      message: "Book issued successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/issues/return/:id  — Return a book
const returnBook = async (req, res) => {
  try {
    const issue = await IssueBook.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue record not found" });
    }

    if (issue.status === "returned") {
      return res.status(400).json({
        success: false,
        message: "This book has already been returned",
      });
    }

    const returnDate = req.body.returnDate ? new Date(req.body.returnDate) : new Date();
    const fine = calculateFine(issue.dueDate, returnDate);

    // Update issue record
    issue.returnDate = returnDate;
    issue.status = "returned";
    issue.fine = fine;
    await issue.save();

    // Increment available copies
    await Book.findByIdAndUpdate(issue.bookId, { $inc: { availableCopies: 1 } });

    // Decrement student issuedBooks count
    await Student.findByIdAndUpdate(issue.studentId, {
      $pull: { issuedBooks: issue._id },
    });

    const populatedIssue = await IssueBook.findById(issue._id)
      .populate("studentId", "name rollNo email")
      .populate("bookId", "title author isbn coverImage");

    res.status(200).json({
      success: true,
      data: populatedIssue,
      fine,
      message: fine > 0 ? `Book returned with fine of ₹${fine}` : "Book returned successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/issues  — Get all issues (with optional filters)
const getAllIssues = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const total = await IssueBook.countDocuments(filter);
    let issues = await IssueBook.find(filter)
      .populate("studentId", "name rollNo email department")
      .populate("bookId", "title author isbn coverImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Dynamically update overdue status and fine
    issues = issues.map((issue) => {
      const obj = issue.toObject();
      if (obj.status !== "returned") {
        obj.status = determineStatus(obj.dueDate, obj.status);
        obj.fine = calculateFine(obj.dueDate);
      }
      return obj;
    });

    res.status(200).json({
      success: true,
      data: issues,
      pagination: { total, page, pages: Math.ceil(total / limit), limit },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/issues/:id
const getIssueById = async (req, res) => {
  try {
    const issue = await IssueBook.findById(req.params.id)
      .populate("studentId", "name rollNo email phone department semester")
      .populate("bookId", "title author isbn coverImage publisher");

    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue record not found" });
    }

    const obj = issue.toObject();
    if (obj.status !== "returned") {
      obj.status = determineStatus(obj.dueDate, obj.status);
      obj.fine = calculateFine(obj.dueDate);
    }

    res.status(200).json({ success: true, data: obj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/issues/student/:studentId
const getIssuesByStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    let issues = await IssueBook.find({ studentId: req.params.studentId })
      .populate("bookId", "title author isbn coverImage category")
      .sort({ createdAt: -1 });

    // Dynamically update overdue status and fine
    issues = issues.map((issue) => {
      const obj = issue.toObject();
      if (obj.status !== "returned") {
        obj.status = determineStatus(obj.dueDate, obj.status);
        obj.fine = calculateFine(obj.dueDate);
      }
      return obj;
    });

    const totalFine = issues.reduce((sum, i) => sum + (i.fine || 0), 0);

    res.status(200).json({
      success: true,
      data: issues,
      student,
      totalFine,
      count: issues.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  issueBook,
  returnBook,
  getAllIssues,
  getIssueById,
  getIssuesByStudent,
};