import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './Dashboard.css';

function Friends() {
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [friendBalances, setFriendBalances] = useState({});
  const [personalExpenses, setPersonalExpenses] = useState([]);
  const [showExpenseHistory, setShowExpenseHistory] = useState(null);
  const [settlingFriend, setSettlingFriend] = useState(null);
  const [settlementAmount, setSettlementAmount] = useState("");
  const navigate = useNavigate();

  // Fetch friends, pending requests, and all users
  useEffect(() => {
    fetchFriends();
    fetchPendingRequests();
    fetchAllUsers();
    fetchPersonalExpenses();
  }, []);

  const fetchFriends = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/friends", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      setFriends(data);
      // Fetch per-friend net balances from backend and store as-is
      try {
        const balancesMap = {};
        await Promise.all(data.map(async (f) => {
          try {
            const r = await fetch(`http://localhost:5000/api/friends/${f.friend._id}/balance`, {
              headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            const j = await r.json();
            // store returned balance directly (do NOT negate/abs/flip signs)
            balancesMap[f.friend._id] = j?.balance ?? 0;
          } catch (e) {
            console.error(`Error fetching balance for ${f.friend._id}:`, e);
            balancesMap[f.friend._id] = 0;
          }
        }));
        setFriendBalances(balancesMap);
      } catch (e) {
        console.error("Error fetching friend balances:", e);
      }
    } catch (err) {
      console.error("Error fetching friends:", err);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/friends/pending", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      setPendingRequests(data);
    } catch (err) {
      console.error("Error fetching pending requests:", err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      setAllUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchPersonalExpenses = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/expenses/all/user", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      setPersonalExpenses(data);
      // Do NOT infer balances from expenses on the frontend.
      // Backend provides per-friend net balances via /api/friends/:friendId/balance
    } catch (err) {
      console.error("Error fetching personal expenses:", err);
    }
  };

  const calculateFriendBalances = (expenses) => {
    const balances = {};
    const currentUser = JSON.parse(localStorage.getItem("user"));

    expenses.forEach(expense => {
      if (expense.type === 'personal') {
        if (expense.title.includes('Settlement')) {
          // For settlement, deduct the amount from the balance
          const otherPersonId = expense.payer._id.toString() === currentUser.id ? expense.friend._id.toString() : expense.payer._id.toString();
          if (!balances[otherPersonId]) balances[otherPersonId] = 0;
          if (expense.payer._id.toString() === currentUser.id) {
            balances[otherPersonId] -= expense.totalAmount;
          } else {
            balances[otherPersonId] += expense.totalAmount;
          }
        } else {
          // Normal logic
          let otherPersonId;
          let amount;

if (expense.payer._id.toString() === currentUser.id) {
          // Current user paid, friend owes
          otherPersonId = expense.friend._id.toString();
          amount = expense.totalAmount; // Positive - current user is owed
        } else {
          // Friend paid, current user owes
          otherPersonId = expense.payer._id.toString();
            amount = -expense.totalAmount; // Negative - current user owes
          }

          if (!balances[otherPersonId]) {
            balances[otherPersonId] = 0;
          }
          balances[otherPersonId] += amount;
        }
      }
    });

    setFriendBalances(balances);
  };

  const sendFriendRequest = async (userId) => {
    try {
      const res = await fetch("http://localhost:5000/api/friends/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ recipientId: userId }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Friend request sent!");
        setTimeout(() => setSuccess(""), 3000);
        fetchAllUsers(); // Refresh to show updated status
      } else {
        setError(data.message);
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error sending friend request");
      setTimeout(() => setError(""), 3000);
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/friends/accept/${requestId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.ok) {
        setSuccess("Friend request accepted!");
        setTimeout(() => setSuccess(""), 3000);
        fetchFriends();
        fetchPendingRequests();
      } else {
        setError("Error accepting request");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error accepting request");
      setTimeout(() => setError(""), 3000);
    }
  };

  const declineRequest = async (requestId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/friends/decline/${requestId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.ok) {
        fetchPendingRequests();
      } else {
        setError("Error declining request");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error declining request");
      setTimeout(() => setError(""), 3000);
    }
  };

  const removeFriend = async (friendId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/friends/${friendId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.ok) {
        setSuccess("Friend removed");
        setTimeout(() => setSuccess(""), 3000);
        fetchFriends();
      } else {
        setError("Error removing friend");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error removing friend");
      setTimeout(() => setError(""), 3000);
    }
  };

  const settleUp = async (friendId, amount) => {
    const balance = friendBalances[friendId];
    if (balance === 0) return;

    const friend = friends.find(f => f.friend._id === friendId)?.friend;
    if (!friend) return;

    // Validate amount
    const settleAmount = parseFloat(amount);
    if (isNaN(settleAmount) || settleAmount <= 0) {
      setError("Please enter a valid amount");
      setTimeout(() => setError(""), 3000);
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("user"));
    const payer = balance > 0 ? friendId : currentUser.id;
    const otherPerson = balance > 0 ? currentUser.id : friendId;

    // Create a settlement expense
    const settlementTitle = balance > 0 ?
      `Settlement: ${friend.name} paid you back` :
      `Settlement: You paid ${friend.name} back`;

    try {
      const res = await fetch("http://localhost:5000/api/expenses/personal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          title: settlementTitle,
          totalAmount: settleAmount,
          friendId: otherPerson,
          payer: payer,
          description: `Settled amount of ₹${settleAmount.toFixed(2)}`,
          transactionType: "settlement",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Amount settled!");
        setTimeout(() => setSuccess(""), 3000);
        setSettlingFriend(null);
        setSettlementAmount("");
        fetchPersonalExpenses(); // Refresh balances
      } else {
        setError(data.message);
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error settling balance");
      setTimeout(() => setError(""), 3000);
    }
  };

  const addPersonalExpense = async () => {
    if (!expenseTitle || !expenseAmount) {
      setError("Title and amount are required");
      setTimeout(() => setError(""), 3000);
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/expenses/personal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          title: expenseTitle,
          totalAmount: expenseAmount,
          friendId: selectedFriend._id,
          description: expenseDescription,
          transactionType: "expense",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Personal expense added!");
        setTimeout(() => setSuccess(""), 3000);
        setSelectedFriend(null);
        setExpenseTitle("");
        setExpenseAmount("");
        setExpenseDescription("");
        fetchPersonalExpenses(); // Refresh balances
      } else {
        setError(data.message);
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      setError("Error adding expense");
      setTimeout(() => setError(""), 3000);
    }
  };

  const filteredUsers = allUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentUser = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="dashboard">
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          SharePay
        </div>
        <div className="navbar-menu">
          <button className="nav-item" onClick={() => navigate("/dashboard")}>
            <span className="nav-icon"></span>
            Dashboard
          </button>
          <button className="nav-item" onClick={() => navigate("/add-expense")}>
            <span className="nav-icon"></span>
            Add Expense
          </button>
          <button className="nav-item" onClick={() => navigate("/balances")}>
            <span className="nav-icon"></span>
            Balances
          </button>
          <button className="nav-item" onClick={() => navigate("/expenses")}>
            <span className="nav-icon"></span>
            Expenses
          </button>
          <button className="nav-item" onClick={() => navigate("/create-group")}>
            <span className="nav-icon"></span>
            Create Group
          </button>
          <button className="nav-item" onClick={() => navigate("/groups")}>
            <span className="nav-icon"></span>
            My Groups
          </button>
          <button className="nav-item active" onClick={() => navigate("/friends")}>
            <span className="nav-icon"></span>
            Friends
          </button>
        </div>
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem("token");
          navigate("/login");
        }}>
          <span className="nav-icon"></span>
          Logout
        </button>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <div className="dashboard-header">
          <h1>Friends</h1>
          <p className="dashboard-subtitle">Connect with friends and manage personal expenses</p>
        </div>
        


        {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}
        {success && <div style={{ color: "green", marginBottom: "10px" }}>{success}</div>}
        

        {/* Pending Friend Requests */}
        {pendingRequests.length > 0 && (
          <div className="card" style={{ marginBottom: "20px" }}>
            <h2>Pending Friend Requests ({pendingRequests.length})</h2>
            {pendingRequests.map(request => (
              <div key={request._id} style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "15px",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                marginBottom: "10px",
                backgroundColor: "#f9fafb"
              }}>
                <div>
                  <strong>{request.requester.name}</strong>
                  <p style={{ margin: "5px 0 0 0", color: "#6b7280", fontSize: "14px" }}>
                    {request.requester.email}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => acceptRequest(request._id)}
                    style={{
                      backgroundColor: "#10b981",
                      color: "white",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontSize: "14px",
                      cursor: "pointer"
                    }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => declineRequest(request._id)}
                    style={{
                      backgroundColor: "#ef4444",
                      color: "white",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontSize: "14px",
                      cursor: "pointer"
                    }}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Current Friends */}
        <div className="card" style={{ marginBottom: "20px" }}>
          <h2>Your Friends ({friends.length})</h2>
          {friends.length === 0 ? (
            <p style={{ textAlign: "center", color: "#6b7280", padding: "20px" }}>
              You haven't added any friends yet. Use the search below to find and connect with friends!
            </p>
          ) : (
            friends.map(friend => {
              const balance = friendBalances[friend.friend._id] || 0;
              const isOwed = balance > 0;
              const owes = balance < 0;

              return (
                <div key={friend._id} style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "20px",
                  marginBottom: "15px",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: "0 0 5px 0", color: "#1f2937" }}>
                        {friend.friend.name}
                      </h3>
                      <p style={{ margin: "0", color: "#6b7280", fontSize: "14px" }}>
                        {friend.friend.email}
                      </p>

                      {/* Balance Display */}
                      <div style={{
                        marginTop: "10px",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "inline-block",
                        backgroundColor: balance === 0 ? "#f3f4f6" :
                                       balance > 0 ? "#d1fae5" : "#fee2e2",
                        color: balance === 0 ? "#6b7280" :
                               balance > 0 ? "#059669" : "#dc2626"
                      }}>
                        {balance === 0 ? "All settled" :
                         balance > 0 ? `Net balance +₹${balance.toFixed(2)}` :
                         `Net balance ₹${balance.toFixed(2)}`}
                      </div>

                      {/* Settle Up Button */}
                      {balance !== 0 && (
                        settlingFriend === friend.friend._id ? (
                          <div style={{ marginTop: "8px", display: "flex", gap: "4px", alignItems: "center" }}>
                            <input
                              type="number"
                              placeholder="Amount"
                              value={settlementAmount}
                              onChange={(e) => setSettlementAmount(e.target.value)}
                              style={{
                                padding: "4px 8px",
                                border: "1px solid #d1d5db",
                                borderRadius: "4px",
                                fontSize: "12px",
                                width: "80px"
                              }}
                            />
                            <button
                              onClick={() => settleUp(friend.friend._id, settlementAmount)}
                              style={{
                                backgroundColor: "#f59e0b",
                                color: "white",
                                border: "none",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                cursor: "pointer",
                                fontWeight: "500"
                              }}
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => {
                                setSettlingFriend(null);
                                setSettlementAmount("");
                              }}
                              style={{
                                backgroundColor: "#6b7280",
                                color: "white",
                                border: "none",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                cursor: "pointer",
                                fontWeight: "500"
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSettlingFriend(friend.friend._id)}
                            style={{
                              marginTop: "8px",
                              backgroundColor: "#f59e0b",
                              color: "white",
                              border: "none",
                              padding: "6px 12px",
                              borderRadius: "4px",
                              fontSize: "12px",
                              cursor: "pointer",
                              fontWeight: "500"
                            }}
                          >
                            Settle Up
                          </button>
                        )
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => setSelectedFriend(friend.friend)}
                          style={{
                            backgroundColor: "#10b981",
                            color: "white",
                            border: "none",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "14px",
                            cursor: "pointer",
                            fontWeight: "500"
                          }}
                        >
                          Add Expense
                        </button>
                        <button
                          onClick={() => setShowExpenseHistory(showExpenseHistory === friend.friend._id ? null : friend.friend._id)}
                          style={{
                            backgroundColor: "#3b82f6",
                            color: "white",
                            border: "none",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "14px",
                            cursor: "pointer",
                            fontWeight: "500"
                          }}
                        >
                          {showExpenseHistory === friend.friend._id ? "Hide History" : "View History"}
                        </button>
                      </div>
                      <button
                        onClick={() => removeFriend(friend.friend._id)}
                        style={{
                          backgroundColor: "#ef4444",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          fontSize: "12px",
                          cursor: "pointer",
                          fontWeight: "500"
                        }}
                      >
                        Remove Friend
                      </button>
                    </div>
                  </div>

                  {/* Expense History */}
                  {showExpenseHistory === friend.friend._id && (
                    <div style={{
                      marginTop: "15px",
                      padding: "15px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb"
                    }}>
                      <h4 style={{ margin: "0 0 10px 0", color: "#1f2937" }}>
                        Expense History with {friend.friend.name}
                      </h4>
                      {personalExpenses.filter(expense =>
                        expense.type === 'personal' &&
                        (expense.friend?._id === friend.friend._id || expense.payer._id === friend.friend._id)
                      ).length === 0 ? (
                        <p style={{ color: "#6b7280", fontStyle: "italic" }}>
                          No expenses yet
                        </p>
                      ) : (
                        personalExpenses
                          .filter(expense =>
                            expense.type === 'personal' &&
                            (expense.friend?._id.toString() === friend.friend._id || expense.payer._id.toString() === friend.friend._id)
                          )
                          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                          .map(expense => (
                            <div key={expense._id} style={{
                              padding: "10px",
                              marginBottom: "8px",
                              backgroundColor: "#ffffff",
                              borderRadius: "6px",
                              border: "1px solid #e5e7eb"
                            }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                  <strong>{expense.title}</strong>
                                  <p style={{ margin: "4px 0", color: "#6b7280", fontSize: "14px" }}>
                                    {expense.description || "No description"}
                                  </p>
                                  <p style={{ margin: "0", color: "#6b7280", fontSize: "12px" }}>
                                    {new Date(expense.date).toLocaleDateString()}
                                  </p>
                                </div>
                                <div style={{
                                  fontSize: "16px",
                                  fontWeight: "bold",
                                  color: (() => {
                                    if (expense.transactionType === "settlement") {
                                      return expense.payer._id.toString() === JSON.parse(localStorage.getItem("user")).id ? "#dc2626" : "#059669";
                                    } else {
                                      return expense.payer._id.toString() === JSON.parse(localStorage.getItem("user")).id ? "#dc2626" : "#059669";
                                    }
                                  })()
                                }}>
                                  {(() => {
                                    if (expense.transactionType === "settlement") {
                                      return expense.payer._id.toString() === JSON.parse(localStorage.getItem("user")).id ? "Paid back" : "Received back";
                                    } else {
                                      return "Net balance";
                                    }
                                  })()} ₹{expense.totalAmount.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Add Personal Expense */}
        {selectedFriend && (
          <div className="card" style={{ marginBottom: "20px" }}>
            <h2>Add Personal Expense</h2>
            <p style={{ color: "#6b7280", marginBottom: "20px" }}>
              Record an expense with <strong>{selectedFriend.name}</strong> - this will track who owes what between you two.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", color: "#374151" }}>
                  Expense Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Dinner at restaurant, Movie tickets..."
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "16px",
                    outline: "none",
                    transition: "border-color 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#10b981"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", color: "#374151" }}>
                  Amount You Paid *
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#6b7280",
                    fontSize: "16px"
                  }}>₹</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    style={{
                      width: "100%",
                      padding: "12px 16px 12px 32px",
                      border: "2px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "16px",
                      outline: "none",
                      transition: "border-color 0.2s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = "#10b981"}
                    onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", color: "#374151" }}>
                  Description (Optional)
                </label>
                <textarea
                  placeholder="Add details about this expense..."
                  value={expenseDescription}
                  onChange={(e) => setExpenseDescription(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "16px",
                    outline: "none",
                    minHeight: "80px",
                    resize: "vertical",
                    transition: "border-color 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#10b981"}
                  onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
                />
              </div>

              <div style={{
                backgroundColor: "#f0f9ff",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #bae6fd",
                marginBottom: "16px"
              }}>
                <p style={{ margin: "0", color: "#0369a1", fontSize: "14px" }}>
                  <strong>Note:</strong> This will record that {selectedFriend.name} owes you ₹{expenseAmount || "0.00"}.
                  You can view and settle balances anytime.
                </p>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button
                  onClick={() => setSelectedFriend(null)}
                  style={{
                    backgroundColor: "#f3f4f6",
                    color: "#374151",
                    border: "1px solid #d1d5db",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#e5e7eb"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#f3f4f6"}
                >
                  Cancel
                </button>
                <button
                  onClick={addPersonalExpense}
                  style={{
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#059669"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#10b981"}
                >
                  Add Expense
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Find New Friends */}
        <div className="card">
          <h2>Find & Connect with Friends</h2>
          <p style={{ color: "#6b7280", marginBottom: "15px" }}>
            Search for users to send friend requests and start splitting expenses together.
          </p>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 16px",
              marginBottom: "20px",
              border: "2px solid #e5e7eb",
              borderRadius: "8px",
              fontSize: "16px",
              outline: "none",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
            onBlur={(e) => e.target.style.borderColor = "#e5e7eb"}
          />

          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {filteredUsers
              .filter(user => user._id !== currentUser?.id) // Don't show current user
              .filter(user => !friends.some(friend => friend.friend._id === user._id)) // Don't show existing friends
              .filter(user => !pendingRequests.some(req =>
                (req.requester._id === currentUser?.id && req.recipient._id === user._id) ||
                (req.requester._id === user._id && req.recipient._id === currentUser?.id)
              )) // Don't show users with pending requests
              .map(user => (
                <div key={user._id} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  marginBottom: "12px",
                  backgroundColor: "#f9fafb",
                  transition: "box-shadow 0.2s"
                }}
                onMouseEnter={(e) => e.target.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)"}
                onMouseLeave={(e) => e.target.style.boxShadow = "none"}
                >
                  <div>
                    <strong style={{ color: "#1f2937" }}>{user.name}</strong>
                    <p style={{ margin: "4px 0 0 0", color: "#6b7280", fontSize: "14px" }}>
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={() => sendFriendRequest(user._id)}
                    style={{
                      backgroundColor: "#3b82f6",
                      color: "white",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontSize: "14px",
                      cursor: "pointer",
                      fontWeight: "500",
                      transition: "background-color 0.2s"
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = "#2563eb"}
                    onMouseLeave={(e) => e.target.style.backgroundColor = "#3b82f6"}
                  >
                    Send Request
                  </button>
                </div>
              ))}

            {filteredUsers.filter(user =>
              user._id !== currentUser?.id &&
              !friends.some(friend => friend.friend._id === user._id) &&
              !pendingRequests.some(req =>
                (req.requester._id === currentUser?.id && req.recipient._id === user._id) ||
                (req.requester._id === user._id && req.recipient._id === currentUser?.id)
              )
            ).length === 0 && searchTerm && (
              <p style={{ textAlign: "center", color: "#6b7280", padding: "20px", fontStyle: "italic" }}>
                No users found matching "{searchTerm}"
              </p>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>SharePay</h3>
            <p>Split expenses effortlessly with friends and groups</p>
          </div>
          <div className="footer-links">
            <div className="footer-section">
              <h4>Features</h4>
              <ul>
                <li><a href="#dashboard">Dashboard</a></li>
                <li><a href="#groups">Groups</a></li>
                <li><a href="#friends">Friends</a></li>
                <li><a href="#expenses">Expenses</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Support</h4>
              <ul>
                <li><a href="#help">Help Center</a></li>
                <li><a href="#contact">Contact Us</a></li>
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms of Service</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Connect</h4>
              <ul>
                <li><a href="#about">About Us</a></li>
                <li><a href="#blog">Blog</a></li>
                <li><a href="#careers">Careers</a></li>
                <li><a href="#feedback">Feedback</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 SharePay. All rights reserved.</p>
          <div className="social-links">
            <a href="#facebook" className="social-link">📘</a>
            <a href="#twitter" className="social-link">🐦</a>
            <a href="#instagram" className="social-link">📷</a>
            <a href="#linkedin" className="social-link">💼</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Friends;