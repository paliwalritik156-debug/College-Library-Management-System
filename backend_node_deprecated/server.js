require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");
const Book = require("./models/Book");
const { importBooksFromOpenLibrary } = require("./services/openLibraryService");

// Route imports
const bookRoutes = require("./routes/bookRoutes");
const studentRoutes = require("./routes/studentRoutes");
const issueRoutes = require("./routes/issueRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const issueRequestRoutes = require("./routes/issueRequestRoutes");
const returnRequestRoutes = require("./routes/returnRequestRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:3000",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ─── Health Check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "📚 College Library Management System API is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/books", bookRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/issue-requests", issueRequestRoutes);
app.use("/api/return-requests", returnRequestRoutes);
app.use("/api/auth", authRoutes);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

/**
 * Drop stale text index (created without language_override) and sync indexes.
 */
const syncBookIndexes = async () => {
  try {
    try {
      const indexes = await Book.collection.indexes();
      const textIndex = indexes.find(
        (idx) => idx.key && idx.key._fts === "text"
      );
      if (textIndex && textIndex.language_override !== "dummy") {
        await Book.collection.dropIndex(textIndex.name);
        console.log("🔧 Dropped conflicting text index on books collection");
      }
    } catch (e) {
      if (e.codeName !== "NamespaceNotFound") {
        throw e;
      }
    }
    await Book.syncIndexes();
  } catch (error) {
    console.warn(`⚠️ Index sync warning: ${error.message}`);
  }
};

/**
 * Seed books from Open Library when the database is empty.
 */
const seedBooksIfEmpty = async () => {
  const count = await Book.countDocuments();
  if (count > 0) {
    console.log(`📚 ${count} books already in libraryDB`);
    return;
  }

  console.log("📥 libraryDB is empty — importing books from Open Library...");
  const result = await importBooksFromOpenLibrary("computer", 100);
  console.log(
    `✅ Import complete: ${result.imported} added, ${result.skipped} skipped (${result.total} fetched)`
  );
  if (result.errors.length > 0) {
    console.warn("⚠️ Import warnings:", result.errors.slice(0, 3).join("; "));
  }
};

const createDefaultAdmin = async () => {
  const Admin = require("./models/Admin");
  const bcrypt = require("bcryptjs");

  // Create admin@library.com if it doesn't exist
  const existing = await Admin.findOne({ email: "admin@library.com" });
  if (!existing) {
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash("Admin@123", salt);
    await Admin.create({
      name: "Library Admin",
      email: "admin@library.com",
      password: password,
      role: "librarian",
    });
    console.log("✅ Default librarian created (admin@library.com / Admin@123)");
  } else {
    console.log("✅ Default librarian already exists (admin@library.com)");
  }
};

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await syncBookIndexes();
  await seedBooksIfEmpty();
  await createDefaultAdmin();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || "development"}`);
  });
};

startServer().catch((error) => {
  console.error(`❌ Failed to start server: ${error.message}`);
  process.exit(1);
});

module.exports = app;
