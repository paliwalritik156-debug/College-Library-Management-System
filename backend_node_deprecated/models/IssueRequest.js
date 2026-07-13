const mongoose = require("mongoose");

/**
 * IssueRequest — Student sends a book request → Librarian approves
 */
const issueRequestSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    requestDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    remarks: {
      type: String,
      default: "",
    },
    // Set when librarian approves → creates IssueBook record
    issueBookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssueBook",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("IssueRequest", issueRequestSchema);
