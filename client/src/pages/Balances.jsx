import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Balances() {
  const [balances, setBalances] = useState([]); // Group balances
  const [friendBalances, setFriendBalances] = useState([]); // Personal/friend balances
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch user's groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/groups", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setGroups(data);
      } catch (err) {
        console.error("Error fetching groups:", err);
      }
    };
    fetchGroups();
  }, [token]);

  // Fetch balances for selected group
  const fetchBalances = async (groupId) => {
    if (!groupId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/balances/group/${groupId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setBalances(data.balances);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Error fetching balances");
      console.error("Error:", err);
    }
  };

  // Fetch personal/friend balances
  useEffect(() => {
    const fetchFriendBalances = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/expenses/all/user", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        const balancesMap = {};

        data.forEach((expense) => {
          if (expense.type === "personal") {
            let friend, amount;
            if (expense.payer._id === currentUser.id) {
              friend = expense.friend;
              amount = expense.totalAmount;
            } else {
              friend = expense.payer;
              amount = -expense.totalAmount;
            }
            if (!balancesMap[friend._id]) balancesMap[friend._id] = { ...friend, amount: 0 };
            balancesMap[friend._id].amount += amount;
          }
        });

        setFriendBalances(Object.values(balancesMap));
      } catch (err) {
        console.error("Error fetching personal balances:", err);
      }
    };

    fetchFriendBalances();
  }, [token, currentUser.id]);

  const handleGroupChange = (e) => {
    const groupId = e.target.value;
    setSelectedGroup(groupId);
    fetchBalances(groupId);
  };

  return (
    <div className="dashboard">
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">SharePay</div>
        <div className="navbar-menu">
          <button className="nav-item" onClick={() => navigate("/dashboard")}>Dashboard</button>
          <button className="nav-item" onClick={() => navigate("/add-expense")}>Add Expense</button>
          <button className="nav-item active" onClick={() => navigate("/balances")}>Balances</button>
          <button className="nav-item" onClick={() => navigate("/expenses")}>Expenses</button>
          <button className="nav-item" onClick={() => navigate("/create-group")}>Create Group</button>
          <button className="nav-item" onClick={() => navigate("/groups")}>My Groups</button>
          <button className="nav-item" onClick={() => navigate("/friends")}>Friends</button>
        </div>
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem("token");
          navigate("/login");
        }}>Logout</button>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <div className="dashboard-header">
          <h1>Balances</h1>
          <p className="dashboard-subtitle">View who owes you and who you owe in your groups and personal expenses</p>
        </div>

        <section className="balance-section">
          <div className="card">

            {/* Personal/Friend Balances */}
            {friendBalances.length > 0 && (
              <div className="balances-list" style={{ marginBottom: "30px" }}>
                <h2>Personal Balances</h2>
                {friendBalances.map(balance => (
                  <div key={balance._id} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "15px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    marginBottom: "10px",
                    backgroundColor: balance.amount > 0 ? "#d1fae5" : balance.amount < 0 ? "#fee2e2" : "#f9fafb"
                  }}>
                    <div>
                      <strong>{balance.name}</strong>
                      <p style={{ margin: "5px 0 0 0", fontSize: "14px", color: "#6b7280" }}>
                        {balance.email}
                      </p>
                    </div>
                    <div style={{
                      fontSize: "18px",
                      fontWeight: "bold",
                      color: balance.amount > 0 ? "#059669" : balance.amount < 0 ? "#dc2626" : "#6b7280"
                    }}>
                      {balance.amount > 0 ? "+" : ""}₹{Math.abs(balance.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Group Selector */}
            <h2>Select a Group</h2>
            <select
              value={selectedGroup}
              onChange={handleGroupChange}
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "8px",
                fontSize: "16px",
                marginBottom: "20px"
              }}
            >
              <option value="">Choose a group...</option>
              {groups.map(group => (
                <option key={group._id} value={group._id}>
                  {group.name}
                </option>
              ))}
            </select>

            {error && <p className="error-msg">{error}</p>}

            {/* Group Balances */}
            {balances.length > 0 && (
              <div className="balances-list">
                <h2>Group Balances</h2>
                {balances.map(balance => (
                  <div
                    key={balance.user.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "15px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      marginBottom: "10px",
                      backgroundColor: balance.amount > 0 ? "#d1fae5" : balance.amount < 0 ? "#fee2e2" : "#f9fafb"
                    }}
                  >
                    <div>
                      <strong>{balance.user.name}</strong>
                      <p style={{ margin: "5px 0 0 0", fontSize: "14px", color: "#6b7280" }}>
                        {balance.user.email}
                      </p>
                    </div>
                    <div style={{
                      fontSize: "18px",
                      fontWeight: "bold",
                      color: balance.amount > 0 ? "#059669" : balance.amount < 0 ? "#dc2626" : "#6b7280"
                    }}>
                      {balance.amount > 0 ? "+" : ""}₹{Math.abs(balance.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedGroup && balances.length === 0 && !error && (
              <p>No expenses in this group yet.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Balances;
