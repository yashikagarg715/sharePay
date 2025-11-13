// server.js
const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");

dotenv.config();
console.log("🔍 MONGO_URI loaded as:", process.env.MONGO_URI);

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connect
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error("❌ MONGO_URI missing from .env");
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB Connected Successfully");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  }
};
connectDB();

// Import Routes
const authRoutes = require("./routes/auth");
const groupRoutes = require("./routes/groups");
const expenseRoutes = require("./routes/expenses");
const balanceRoutes = require("./routes/balances");
const usersRoutes = require("./routes/users");  // ✅ IMPORTANT!!

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/balances", balanceRoutes);
app.use("/api/users", usersRoutes);  // ✅ MUST HAVE

// DEFAULT route
app.get("/", (req, res) => {
  res.send("🚀 Splitwise Backend Running Successfully!");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
