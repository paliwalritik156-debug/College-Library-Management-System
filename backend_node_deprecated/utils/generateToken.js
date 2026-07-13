const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || "fallback_secret_for_dev", {
    expiresIn: "7d",
  });
};

module.exports = generateToken;
