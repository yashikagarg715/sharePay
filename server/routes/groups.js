const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { 
  createGroup, 
  getMyGroups, 
  deleteGroup 
} = require("../controllers/groupController");

// 👉 Create a new group
router.post("/", auth, createGroup);

// 👉 Get all groups of the logged-in user
router.get("/", auth, getMyGroups);

// 👉 Get a single group (with members)
router.get("/:id", auth, async (req, res) => {
  try {
    const Group = require("../models/Group");

    const group = await Group.findById(req.params.id)
      .populate("members", "name email");

    if (!group)
      return res.status(404).json({ message: "Group not found" });

    // User must be a member to view
    if (!group.members.some(m => m._id.toString() === req.user.id)) {
      return res.status(403).json({ message: "Not authorized to view this group" });
    }

    res.json(group);
  } catch (err) {
    console.error("❌ Group fetch error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 👉 DELETE a group
router.delete("/delete-group/:id", deleteGroup);


module.exports = router;
