// middleware/auth.js
const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  try {
    // Accept both "x-auth-token" OR "Authorization: Bearer token"
    let token =
      req.header("x-auth-token") ||
      (req.header("authorization") &&
        req.header("authorization").startsWith("Bearer ")
        ? req.header("authorization").split(" ")[1]
        : null);

    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Token contains { id: user._id } from login
    req.user = {
      id: decoded.id,  // safe & consistent
    };

    next();
  } catch (err) {
    console.error("❌ Auth Middleware Error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = auth;
