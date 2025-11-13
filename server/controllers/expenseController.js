const Expense = require("../models/Expense");
const Group = require("../models/Group");

// ---------------- CREATE EXPENSE ----------------
exports.createExpense = async (req, res) => {
  try {
    const { title, totalAmount, payer, description, date, groupId } = req.body;

    if (!title || !totalAmount || !payer)
      return res.status(400).json({ message: "title, totalAmount & payer required" });

    // ⚠ If no group selected → create a SINGLE-PERSON expense
    let shares = [];

    if (groupId) {
      // GROUP EXPENSE LOGIC
      const group = await Group.findById(groupId);
      if (!group) return res.status(404).json({ message: "Group not found" });

      // Check payer in group
      if (!group.members.map(m => m.toString()).includes(payer)) {
        return res.status(400).json({ message: "Payer must be a member of the group" });
      }

      const num = group.members.length;
      const equal = (Number(totalAmount) / num).toFixed(2);

      shares = group.members.map(m => ({
        user: m,
        amount: Number(equal),
      }));
    } else {
      // PERSONAL EXPENSE = Only payer
      shares = [{ user: payer, amount: Number(totalAmount) }];
    }

    const expense = await Expense.create({
      title,
      totalAmount,
      payer,
      shares,
      description: description || "",
      date: date || new Date(),
      group: groupId || null,
      createdBy: req.user.id,
    });

    const populated = await Expense.findById(expense._id)
      .populate("payer", "name email")
      .populate("shares.user", "name email");

    res.status(201).json({ message: "Expense added!", expense: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// ---------------- GET ALL EXPENSES (FOR RECENT EXPENSES PAGE) ----------------
exports.getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      "shares.user": req.user.id
    })
      .sort({ createdAt: -1 })
      .populate("payer", "name email")
      .populate("shares.user", "name email");

    res.json(expenses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// ---------------- GET EXPENSE BY GROUP ----------------
exports.getExpensesByGroup = async (req, res) => {
  try {
    const { groupId } = req.query;
    if (!groupId) return res.status(400).json({ message: "groupId required" });

    const expenses = await Expense.find({ group: groupId })
      .sort({ createdAt: -1 })
      .populate("payer", "name email")
      .populate("shares.user", "name email");

    res.json(expenses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// ---------------- GET SINGLE EXPENSE ----------------
exports.getExpense = async (req, res) => {
  try {
    const e = await Expense.findById(req.params.id)
      .populate("payer", "name email")
      .populate("shares.user", "name email");

    if (!e) return res.status(404).json({ message: "Expense not found" });

    res.json(e);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// ---------------- UPDATE EXPENSE ----------------
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id).populate("group");

    if (!expense) return res.status(404).json({ message: "Expense not found" });

    if (expense.payer.toString() !== req.user.id)
      return res.status(403).json({ message: "Not allowed to update" });

    const { title, description, date, totalAmount } = req.body;

    if (title) expense.title = title;
    if (description) expense.description = description;
    if (date) expense.date = date;

    // Recalculate shares if amount updated
    if (totalAmount) {
      expense.totalAmount = totalAmount;
      if (expense.group) {
        const group = await Group.findById(expense.group);
        const equal = (Number(totalAmount) / group.members.length).toFixed(2);
        expense.shares = group.members.map((m) => ({
          user: m,
          amount: Number(equal),
        }));
      } else {
        // personal expense
        expense.shares = [{ user: expense.payer, amount: Number(totalAmount) }];
      }
    }

    const updated = await expense.save();

    res.json({ message: "Expense updated", expense: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// ---------------- DELETE EXPENSE ----------------
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) return res.status(404).json({ message: "Expense not found" });

    if (expense.payer.toString() !== req.user.id)
      return res.status(403).json({ message: "Not allowed to delete" });

    await expense.deleteOne();

    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
