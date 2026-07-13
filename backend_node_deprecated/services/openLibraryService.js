const axios = require("axios");
const Book = require("../models/Book");

const OPEN_LIBRARY_BASE = "https://openlibrary.org";

const LANGUAGE_MAP = {
  eng: "English",
  en: "English",
  fre: "French",
  fr: "French",
  ger: "German",
  de: "German",
  spa: "Spanish",
  es: "Spanish",
  chi: "Chinese",
  zh: "Chinese",
  jpn: "Japanese",
  ja: "Japanese",
  hin: "Hindi",
  hi: "Hindi",
  und: "Unknown",
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const mapLanguage = (code) => {
  if (!code) return "English";
  const normalized = String(code).toLowerCase();
  return LANGUAGE_MAP[normalized] || code;
};

/**
 * Fetch books from Open Library API
 * @param {string} query - search query
 * @param {number} limit - number of results
 * @returns {Array} raw docs from Open Library
 */
const fetchBooksFromOpenLibrary = async (query = "computer", limit = 100) => {
  const url = `${OPEN_LIBRARY_BASE}/search.json?q=${encodeURIComponent(
    query
  )}&limit=${limit}`;
  const response = await axios.get(url, { timeout: 15000 });
  return response.data.docs || [];
};

/**
 * Transform Open Library doc to our Book schema shape
 * @param {Object} doc - Open Library document
 * @returns {Object} book data
 */
const transformOpenLibraryDoc = (doc) => {
  const isbn =
    doc.isbn && doc.isbn.length > 0
      ? doc.isbn[0]
      : `OL-${doc.key?.replace("/works/", "") || Math.random().toString(36).slice(2)}`;

  const coverId = doc.cover_i;
  const coverImage = coverId
    ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
    : "";

  return {
    title: doc.title || "Unknown Title",
    author:
      doc.author_name && doc.author_name.length > 0
        ? doc.author_name.join(", ")
        : "Unknown Author",
    isbn: isbn,
    publisher:
      doc.publisher && doc.publisher.length > 0
        ? doc.publisher[0]
        : "Unknown Publisher",
    publishYear: doc.first_publish_year || null,
    category:
      doc.subject && doc.subject.length > 0 ? doc.subject[0] : "General",
    language: mapLanguage(
      doc.language && doc.language.length > 0 ? doc.language[0] : "eng"
    ),
    coverImage: coverImage,
    description: doc.first_sentence
      ? typeof doc.first_sentence === "string"
        ? doc.first_sentence
        : doc.first_sentence.value || ""
      : "",
    totalCopies: 3,
    availableCopies: 3,
  };
};

/**
 * Import books from Open Library into MongoDB
 * Prevents duplicate books by checking ISBN
 * @param {string} query
 * @param {number} limit
 * @returns {Object} result summary
 */
const importBooksFromOpenLibrary = async (query = "computer", limit = 100) => {
  const docs = await fetchBooksFromOpenLibrary(query, limit);

  let imported = 0;
  let skipped = 0;
  const errors = [];

  for (const doc of docs) {
    try {
      const bookData = transformOpenLibraryDoc(doc);

      // Prevent duplicates: check by ISBN first, then title+author
      const existingBook = await Book.findOne({
        $or: [
          { isbn: bookData.isbn },
          {
            title: { $regex: new RegExp(`^${escapeRegex(bookData.title)}$`, "i") },
            author: { $regex: new RegExp(`^${escapeRegex(bookData.author)}$`, "i") },
          },
        ],
      });

      if (existingBook) {
        skipped++;
        continue;
      }

      await Book.create(bookData);
      imported++;
    } catch (err) {
      errors.push(`Error importing "${doc.title || "unknown"}": ${err.message}`);
    }
  }

  return {
    total: docs.length,
    imported,
    skipped,
    errors: errors.slice(0, 10),
  };
};

module.exports = {
  fetchBooksFromOpenLibrary,
  transformOpenLibraryDoc,
  importBooksFromOpenLibrary,
};
