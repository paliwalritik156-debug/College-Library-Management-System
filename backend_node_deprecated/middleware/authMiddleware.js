const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Admin = require("../models/Admin");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_for_dev");

      if (decoded.role === "student") {
        req.user = await Student.findById(decoded.id).select("-password");
        if (!req.user) {
          return res.status(401).json({ success: false, message: "Not authorized, student not found" });
        }
        req.user.role = "student";
      } else if (decoded.role === "librarian") {
        req.user = await Admin.findById(decoded.id).select("-password");
        if (!req.user) {
          return res.status(401).json({ success: false, message: "Not authorized, librarian not found" });
        }
        req.user.role = "librarian";
      } else {
        return res.status(401).json({ success: false, message: "Not authorized, invalid role" });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: "Not authorized, no token" });
  }
};

module.exports = { protect };
