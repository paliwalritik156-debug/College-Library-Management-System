/**
 * Fine Calculator Utility
 * Rule: 15 days allowed. After due date → ₹10 per day per book.
 */

const FINE_RATE_PER_DAY = 10; // ₹10 per day
const ALLOWED_DAYS = 15; // 15-day loan period

/**
 * Calculate the due date from issue date
 * @param {Date} issueDate
 * @returns {Date} dueDate
 */
const calculateDueDate = (issueDate = new Date()) => {
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + ALLOWED_DAYS);
  return dueDate;
};

/**
 * Calculate fine for a given issue record
 * @param {Date} dueDate
 * @param {Date} returnDate - if null, use today
 * @returns {number} fine amount in rupees
 */
const calculateFine = (dueDate, returnDate = null) => {
  const checkDate = returnDate ? new Date(returnDate) : new Date();
  const due = new Date(dueDate);

  // Normalize to midnight for day-level comparison
  checkDate.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const diffMs = checkDate - due;
  if (diffMs <= 0) return 0;

  const overdueDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return overdueDays * FINE_RATE_PER_DAY;
};

/**
 * Determine status based on dates
 * @param {Date} dueDate
 * @param {string} currentStatus
 * @returns {string} status
 */
const determineStatus = (dueDate, currentStatus) => {
  if (currentStatus === "returned") return "returned";
  const now = new Date();
  return now > new Date(dueDate) ? "overdue" : "issued";
};

module.exports = {
  calculateDueDate,
  calculateFine,
  determineStatus,
  FINE_RATE_PER_DAY,
  ALLOWED_DAYS,
};