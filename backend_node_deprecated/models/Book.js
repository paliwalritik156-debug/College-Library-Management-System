const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },
    isbn: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    publisher: {
      type: String,
      trim: true,
      default: "Unknown",
    },
    publishYear: {
      type: Number,
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    language: {
      type: String,
      trim: true,
      default: "English",
    },
    coverImage: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    totalCopies: {
      type: Number,
      required: [true, "Total copies is required"],
      min: [1, "At least 1 copy is required"],
      default: 1,
    },
    availableCopies: {
      type: Number,
      min: [0, "Available copies cannot be negative"],
      default: 1,
    },
  },
  { timestamps: true }
);

// Text index for full-text search.
// language_override: "none" prevents conflict with the book's `language` field
// (MongoDB otherwise treats `language` as the text-index language override).
bookSchema.index(
  { title: "text", author: "text", category: "text" },
  { default_language: "english", language_override: "dummy" }
);

module.exports = mongoose.model("Book", bookSchema);