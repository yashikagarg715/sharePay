// controllers/friendController.js
const Friend = require("../models/Friend");
const User = require("../models/User");

// Send friend request
const sendFriendRequest = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const requesterId = req.user.id;

    // Check if users exist
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if request already exists
    const existingRequest = await Friend.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId }
      ]
    });

    if (existingRequest) {
      return res.status(400).json({ message: "Friend request already exists" });
    }

    const friendRequest = new Friend({
      requester: requesterId,
      recipient: recipientId
    });

    await friendRequest.save();
    res.status(201).json({ message: "Friend request sent" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Accept friend request
const acceptFriendRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id;

    const friendRequest = await Friend.findById(requestId);
    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    if (friendRequest.recipient.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    friendRequest.status = "accepted";
    await friendRequest.save();

    res.json({ message: "Friend request accepted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Decline friend request
const declineFriendRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id;

    const friendRequest = await Friend.findById(requestId);
    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    if (friendRequest.recipient.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    friendRequest.status = "declined";
    await friendRequest.save();

    res.json({ message: "Friend request declined" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get friends list
const getFriends = async (req, res) => {
  try {
    const userId = req.user.id;

    const friends = await Friend.find({
      $or: [
        { requester: userId, status: "accepted" },
        { recipient: userId, status: "accepted" }
      ]
    })
    .populate("requester", "name email")
    .populate("recipient", "name email");

    const friendList = friends.map(friend => {
      const friendUser = friend.requester._id.toString() === userId
        ? friend.recipient
        : friend.requester;
      return {
        _id: friend._id,
        friend: friendUser,
        status: friend.status,
        createdAt: friend.createdAt
      };
    });

    res.json(friendList);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get pending friend requests
const getPendingRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await Friend.find({
      recipient: userId,
      status: "pending"
    })
    .populate("requester", "name email");

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Remove friend
const removeFriend = async (req, res) => {
  try {
    const { friendId } = req.params;
    const userId = req.user.id;

    const friendship = await Friend.findOne({
      $or: [
        { requester: userId, recipient: friendId, status: "accepted" },
        { requester: friendId, recipient: userId, status: "accepted" }
      ]
    });

    if (!friendship) {
      return res.status(404).json({ message: "Friendship not found" });
    }

    await Friend.findByIdAndDelete(friendship._id);
    res.json({ message: "Friend removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  getPendingRequests,
  removeFriend
};