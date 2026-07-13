const Book = require("../models/Book");
const Student = require("../models/Student");
const IssueBook = require("../models/IssueBook");
const { calculateFine, determineStatus } = require("../utils/fineCalculator");

// GET /api/dashboard/admin
const getAdminDashboard = async (req, res) => {
  try {
    const IssueRequest = require("../models/IssueRequest");
    const ReturnRequest = require("../models/ReturnRequest");

    const [totalBooks, totalStudents, allIssues, pendingIssueRequests, pendingReturnRequests] = await Promise.all([
      Book.countDocuments(),
      Student.countDocuments(),
      IssueBook.find().select("status dueDate fine returnDate"),
      IssueRequest.countDocuments({ status: "pending" }),
      ReturnRequest.countDocuments({ status: "pending" }),
    ]);

    let issuedCount = 0;
    let returnedCount = 0;
    let overdueCount = 0;
    let totalFine = 0;

    allIssues.forEach((issue) => {
      const status =
        issue.status === "returned"
          ? "returned"
          : determineStatus(issue.dueDate, issue.status);
      const fine =
        issue.status === "returned"
          ? issue.fine || 0
          : calculateFine(issue.dueDate);

      if (status === "issued" || status === "return requested") issuedCount++;
      else if (status === "returned") returnedCount++;
      else if (status === "overdue") overdueCount++;

      totalFine += fine;
    });

    // Available books total
    const availableBooksAgg = await Book.aggregate([
      { $group: { _id: null, total: { $sum: "$availableCopies" } } },
    ]);
    const availableBooks = availableBooksAgg[0]?.total || 0;

    // Recent activities
    const recentIssues = await IssueBook.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("studentId", "name rollNo")
      .populate("bookId", "title coverImage");

    // Books by category
    const booksByCategory = await Book.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalBooks,
        availableBooks,
        issuedBooks: issuedCount,
        returnedBooks: returnedCount,
        overdueBooks: overdueCount,
        totalStudents,
        totalFine: Math.round(totalFine),
        pendingBookRequests: pendingIssueRequests,
        pendingReturnRequests: pendingReturnRequests,
        recentIssues,
        booksByCategory,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/dashboard/student/:studentId
const getStudentDashboard = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    let issues = await IssueBook.find({ studentId })
      .populate("bookId", "title author isbn coverImage category")
      .sort({ createdAt: -1 });

    let myBooks = [];
    let borrowHistory = [];
    let totalFine = 0;
    let currentFine = 0;

    issues.forEach((issue) => {
      const obj = issue.toObject();
      const fine =
        obj.status === "returned"
          ? obj.fine || 0
          : calculateFine(obj.dueDate);
      obj.fine = fine;

      if (obj.status !== "returned") {
        obj.status = determineStatus(obj.dueDate, obj.status);
        currentFine += fine;
        myBooks.push(obj);
      } else {
        borrowHistory.push(obj);
      }

      totalFine += fine;
    });

    res.status(200).json({
      success: true,
      data: {
        student,
        myBooks,
        borrowHistory,
        totalFine: Math.round(totalFine),
        currentFine: Math.round(currentFine),
        totalBorrowed: issues.length,
        currentlyIssued: myBooks.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAdminDashboard, getStudentDashboard };
