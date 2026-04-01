// routes/friends.js
const router = require("express").Router();
const {
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  getPendingRequests,
  removeFriend
} = require("../controllers/friendController");
const auth = require("../middleware/auth");
const Expense = require("../models/Expense");

// Send friend request
router.post("/request", auth, sendFriendRequest);

// Accept friend request
router.put("/accept/:requestId", auth, acceptFriendRequest);

// Decline friend request
router.put("/decline/:requestId", auth, declineFriendRequest);

// Get friends list
router.get("/", auth, getFriends);

// Get pending friend requests
router.get("/pending", auth, getPendingRequests);

// Remove friend
router.delete("/:friendId", auth, removeFriend);




router.get("/:friendId/balance", auth, async (req, res) => {
  try {
    const { friendId } = req.params;
    const currentUserId = req.user.id;

    const expenses = await Expense.find({
      type: "personal",
      $or: [
        { payer: currentUserId, friend: friendId },
        { payer: friendId, friend: currentUserId }
      ]
    });

    let balance = 0;

    expenses.forEach(expense => {
      // NORMAL PERSONAL EXPENSE
      if (expense.transactionType === "expense") {
        expense.shares.forEach(share => {
          // You paid → friend owes you
          if (
            expense.payer.toString() === currentUserId &&
            share.user.toString() === friendId
          ) {
            balance += share.amount;
          }

          // Friend paid → you owe friend
          if (
            expense.payer.toString() === friendId &&
            share.user.toString() === currentUserId
          ) {
            balance -= share.amount;
          }
        });
      }

      // SETTLEMENT
      if (expense.transactionType === "settlement") {
        if (expense.payer.toString() === currentUserId) {
          // you paid money → reduces what you owe
          balance -= expense.totalAmount;
        } else {
          // friend paid you → increases what friend owes
          balance += expense.totalAmount;
        }
      }
    });

    res.json({ balance: Number(balance.toFixed(2)) });
  } catch (err) {
    console.error("Error calculating friend balance:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;