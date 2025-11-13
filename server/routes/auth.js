// routes/auth.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/authController");
const auth = require("../middleware/auth");
const User = require("../models/User");

// Register User
router.post("/register", ctrl.registerUser);

// Login User
router.post("/login", ctrl.loginUser);

// Get all users (protected route for CreateGroup.jsx)
router.get("/", auth, async (req, res) => {
  try {
    const users = await User.find().select("_id name email");
    res.json(users);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
