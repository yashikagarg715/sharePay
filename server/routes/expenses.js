// routes/expenses.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/expenseController");

// Create Expense
router.post("/", auth, ctrl.createExpense);

// Get expenses for a group → /api/expenses?groupId=...
router.get("/", auth, ctrl.getExpensesByGroup);

// NEW: Get ALL expenses of logged-in user (RecentExpenses.jsx)
router.get("/all/user", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const Expense = require("../models/Expense");
    const expenses = await Expense.find({
      "shares.user": userId,
    })
      .populate("payer", "name email")
      .populate("shares.user", "name email")
      .sort({ createdAt: -1 });

    res.json(expenses);
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get single expense
router.get("/:id", auth, ctrl.getExpense);

// Update expense
router.put("/:id", auth, ctrl.updateExpense);

// Delete expense
router.delete("/:id", auth, ctrl.deleteExpense);

module.exports = router;
