// controllers/groupController.js
const Group = require("../models/Group");
const User = require("../models/User");

// ---------------- CREATE NEW GROUP ----------------
exports.createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;

    // Basic validation
    if (!name || !Array.isArray(members) || members.length === 0) {
      return res
        .status(400)
        .json({ message: "Group name and at least one member required" });
    }

    // Add logged-in user automatically if missing
    if (!members.includes(req.user.id)) {
      members.push(req.user.id);
    }

    // Validate all members exist
    const matched = await User.find({ _id: { $in: members } }).select("_id");
    if (matched.length !== members.length) {
      return res
        .status(400)
        .json({ message: "One or more members do not exist" });
    }

    // Create group
    const group = await Group.create({
      name,
      members,
      createdBy: req.user.id,
    });

    const populated = await Group.findById(group._id).populate(
      "members",
      "name email"
    );

    res.status(201).json({
      message: "Group created successfully",
      group: populated,
    });
  } catch (err) {
    console.error("❌ Group Create Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ---------------- GET ALL GROUPS OF LOGGED-IN USER ----------------
exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id }).populate(
      "members",
      "name email"
    );

    res.json(groups);
  } catch (err) {
    console.error("❌ Fetch Groups Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ---------------- DELETE GROUP ----------------
exports.deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // Only creator can delete OR admin (optional)
    if (group.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the group creator can delete this group",
      });
    }

    await group.deleteOne();

    res.json({ message: "Group deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Group Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
