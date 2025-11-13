// routes/balances.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Expense = require("../models/Expense");
const Group = require("../models/Group");

// GET /api/balances/group/:groupId
router.get("/group/:groupId", auth, async (req, res) => {
  try {
    const { groupId } = req.params;

    // 1) Check group exists
    const group = await Group.findById(groupId).populate(
      "members",
      "name email"
    );
    if (!group)
      return res.status(404).json({ message: "Group not found" });

    // 2) Get all expenses of the group
    const expenses = await Expense.find({ group: groupId });

    // net[userId] = money user should receive (+) or pay (-)
    const net = {};

    // Initialize all group members with 0 balance
    group.members.forEach((m) => {
      net[m._id.toString()] = 0;
    });

    // 3) Calculate balances
    expenses.forEach((e) => {
      // payer paid full amount → others owe payer
      net[e.payer.toString()] += Number(e.totalAmount);

      // each share reduces that user's balance
      e.shares.forEach((s) => {
        net[s.user.toString()] -= Number(s.amount);
      });
    });

    // 4) Format clean response
    const result = group.members.map((m) => ({
      user: {
        id: m._id,
        name: m.name,
        email: m.email,
      },
      amount: Number(net[m._id.toString()].toFixed(2)),
    }));

    res.json({ balances: result });
  } catch (err) {
    console.error("❌ Balance Error:", err);
    res.status(500).json({
      message: "Server error calculating balances",
      error: err.message,
    });
  }
});

module.exports = router;
