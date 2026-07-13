const IssueRequest = require("../models/IssueRequest");
const IssueBook = require("../models/IssueBook");
const Book = require("../models/Book");
const Student = require("../models/Student");
const ReturnRequest = require("../models/ReturnRequest");
const { calculateDueDate } = require("../utils/fineCalculator");

// POST /api/issue-requests  — Student requests a book
const createIssueRequest = async (req, res) => {
  try {
    const { studentId, bookId } = req.body;

    if (!studentId || !bookId) {
      return res.status(400).json({ success: false, message: "studentId and bookId are required" });
    }

    const [student, book] = await Promise.all([
      Student.findById(studentId),
      Book.findById(bookId),
    ]);

    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    if (!book) return res.status(404).json({ success: false, message: "Book not found" });
    if (book.availableCopies <= 0) {
      return res.status(400).json({ success: false, message: "No copies available for this book" });
    }

    // Check if student already has this book issued
    const alreadyIssued = await IssueBook.findOne({ studentId, bookId, status: { $in: ["issued", "overdue"] } });
    if (alreadyIssued) {
      return res.status(409).json({ success: false, message: "You already have this book issued. Please return it before requesting again." });
    }

    // Check if a pending request already exists
    const existing = await IssueRequest.findOne({ studentId, bookId, status: "pending" });
    if (existing) {
      return res.status(409).json({ success: false, message: "You have already requested this book." });
    }

    // Check if student has a return request pending for the same book
    const pendingReturn = await ReturnRequest.findOne({ studentId, bookId, status: "pending" });
    if (pendingReturn) {
      return res.status(409).json({ success: false, message: "Your return request is under review." });
    }

    const request = await IssueRequest.create({ studentId, bookId });
    const populated = await IssueRequest.findById(request._id)
      .populate("studentId", "name rollNo department")
      .populate("bookId", "title author coverImage isbn");

    res.status(201).json({ success: true, data: populated, message: "Book request sent to librarian" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/issue-requests  — Get all requests (librarian)
const getAllIssueRequests = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const requests = await IssueRequest.find(filter)
      .populate("studentId", "name rollNo department semester email")
      .populate("bookId", "title author isbn coverImage")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: requests, count: requests.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/issue-requests/student/:studentId  — Student's own requests
const getStudentIssueRequests = async (req, res) => {
  try {
    const requests = await IssueRequest.find({ studentId: req.params.studentId })
      .populate("bookId", "title author isbn coverImage category")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/issue-requests/:id/approve  — Librarian approves
const approveIssueRequest = async (req, res) => {
  try {
    const request = await IssueRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (request.status !== "pending") {
      return res.status(400).json({ success: false, message: `Request already ${request.status}` });
    }

    const book = await Book.findById(request.bookId);
    if (!book || book.availableCopies <= 0) {
      return res.status(400).json({ success: false, message: "No copies available" });
    }

    const issueDate = new Date();
    const dueDate = calculateDueDate(issueDate);

    // Create IssueBook record
    const issueBook = await IssueBook.create({
      studentId: request.studentId,
      bookId: request.bookId,
      issueDate,
      dueDate,
      status: "issued",
    });

    // Decrement available copies
    await Book.findByIdAndUpdate(request.bookId, { $inc: { availableCopies: -1 } });

    // Update student's issuedBooks
    await Student.findByIdAndUpdate(request.studentId, { $push: { issuedBooks: issueBook._id } });

    // Mark request as approved
    request.status = "approved";
    request.issueBookId = issueBook._id;
    await request.save();

    const populated = await IssueRequest.findById(request._id)
      .populate("studentId", "name rollNo")
      .populate("bookId", "title author")
      .populate("issueBookId");

    res.status(200).json({ success: true, data: populated, message: "Book issued successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/issue-requests/:id/reject  — Librarian rejects
const rejectIssueRequest = async (req, res) => {
  try {
    const request = await IssueRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });

    request.status = "rejected";
    request.remarks = req.body.remarks || "Rejected by librarian";
    await request.save();

    res.status(200).json({ success: true, data: request, message: "Request rejected" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/issue-requests/:id  — Student cancels pending request
const cancelIssueRequest = async (req, res) => {
  try {
    const request = await IssueRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (request.status !== "pending") {
      return res.status(400).json({ success: false, message: "Only pending requests can be cancelled" });
    }
    request.status = "cancelled";
    await request.save();
    res.status(200).json({ success: true, message: "Request cancelled" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createIssueRequest,
  getAllIssueRequests,
  getStudentIssueRequests,
  approveIssueRequest,
  rejectIssueRequest,
  cancelIssueRequest,
};
