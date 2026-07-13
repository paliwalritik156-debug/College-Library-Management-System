/**
 * Admin / Librarian-only middleware
 * Must be used AFTER the protect middleware
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "librarian") {
    return next();
  }
  res.status(403).json({
    success: false,
    message: "Access denied. Librarian role required.",
  });
};

module.exports = { adminOnly };
