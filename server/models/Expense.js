// models/Expense.js
const mongoose = require("mongoose");

const shareSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true }
}, { _id: false });

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  payer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  shares: { type: [shareSchema], default: [] },
  description: { type: String },
  date: { type: Date, default: Date.now },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("Expense", expenseSchema);
