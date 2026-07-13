const ReturnRequest = require("../models/ReturnRequest");
const IssueBook = require("../models/IssueBook");
const Book = require("../models/Book");
const { calculateFine } = require("../utils/fineCalculator");

// POST /api/return-requests  — Student initiates return
const createReturnRequest = async (req, res) => {
  try {
    const { studentId, bookId, issueBookId } = req.body;

    if (!studentId || !bookId || !issueBookId) {
      return res.status(400).json({ success: false, message: "studentId, bookId, and issueBookId are required" });
    }

    const issueBook = await IssueBook.findById(issueBookId);
    if (!issueBook) return res.status(404).json({ success: false, message: "Issue record not found" });
    if (issueBook.status === "returned") {
      return res.status(400).json({ success: false, message: "Book already returned" });
    }

    // Check if pending return request already exists
    const existing = await ReturnRequest.findOne({ issueBookId, status: "pending" });
    if (existing) {
      return res.status(409).json({ success: false, message: "A pending return request already exists" });
    }

    const fine = calculateFine(issueBook.dueDate);

    const returnRequest = await ReturnRequest.create({ studentId, bookId, issueBookId, fine });
    
    // Update IssueBook status
    issueBook.status = "return requested";
    await issueBook.save();
    
    const populated = await ReturnRequest.findById(returnRequest._id)
      .populate("studentId", "name rollNo department")
      .populate("bookId", "title author coverImage")
      .populate("issueBookId");

    res.status(201).json({ success: true, data: populated, message: "Return request sent to librarian" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/return-requests  — All return requests (librarian)
const getAllReturnRequests = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const requests = await ReturnRequest.find(filter)
      .populate("studentId", "name rollNo department email")
      .populate("bookId", "title author isbn coverImage")
      .populate("issueBookId")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: requests, count: requests.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/return-requests/student/:studentId
const getStudentReturnRequests = async (req, res) => {
  try {
    const requests = await ReturnRequest.find({ studentId: req.params.studentId })
      .populate("bookId", "title author coverImage isbn")
      .populate("issueBookId")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/return-requests/:id/confirm  — Librarian confirms return
const confirmReturnRequest = async (req, res) => {
  try {
    const returnReq = await ReturnRequest.findById(req.params.id);
    if (!returnReq) return res.status(404).json({ success: false, message: "Return request not found" });
    if (returnReq.status !== "pending") {
      return res.status(400).json({ success: false, message: `Return already ${returnReq.status}` });
    }

    const returnDate = new Date();
    const issueBook = await IssueBook.findById(returnReq.issueBookId);
    const fine = calculateFine(issueBook.dueDate, returnDate);

    // Update issue record
    issueBook.returnDate = returnDate;
    issueBook.status = "returned";
    issueBook.fine = fine;
    await issueBook.save();

    // Restore book availability
    await Book.findByIdAndUpdate(returnReq.bookId, { $inc: { availableCopies: 1 } });

    // Decrement student issuedBooks count
    const Student = require("../models/Student");
    await Student.findByIdAndUpdate(returnReq.studentId, { $pull: { issuedBooks: issueBook._id } });

    // Mark return request as confirmed
    returnReq.status = "confirmed";
    returnReq.fine = fine;
    returnReq.remarks = req.body.remarks || "Return confirmed by librarian";
    await returnReq.save();

    const populated = await ReturnRequest.findById(returnReq._id)
      .populate("studentId", "name rollNo")
      .populate("bookId", "title author");

    res.status(200).json({
      success: true,
      data: populated,
      fine,
      message: fine > 0 ? `Return confirmed. Fine: ₹${fine}` : "Return confirmed. No fine.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/return-requests/:id/reject
const rejectReturnRequest = async (req, res) => {
  try {
    const returnReq = await ReturnRequest.findById(req.params.id);
    if (!returnReq) return res.status(404).json({ success: false, message: "Request not found" });

    returnReq.status = "rejected";
    returnReq.remarks = req.body.remarks || "Rejected by librarian";
    await returnReq.save();

    // Revert IssueBook status to return rejected so student knows
    const IssueBook = require("../models/IssueBook");
    await IssueBook.findByIdAndUpdate(returnReq.issueBookId, { status: "return rejected" });

    res.status(200).json({ success: true, data: returnReq, message: "Return request rejected" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReturnRequest,
  getAllReturnRequests,
  getStudentReturnRequests,
  confirmReturnRequest,
  rejectReturnRequest,
};
