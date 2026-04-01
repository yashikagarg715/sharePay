import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [balances, setBalances] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const grpRes = await fetch(
        `http://localhost:5000/api/groups/${groupId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      const grpData = await grpRes.json();
      setGroup(grpData);

      const balRes = await fetch(
        `http://localhost:5000/api/balances/group/${groupId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      const balData = await balRes.json();
      setBalances(balData.balances);

      const expRes = await fetch(
        `http://localhost:5000/api/expenses?groupId=${groupId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      const expData = await expRes.json();
      setExpenses(expData);
    };

    loadData();
  }, [groupId]);

  if (!group) return <p>Loading group...</p>;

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
          <button className="nav-item active" onClick={() => navigate("/groups")}>
            <span className="nav-icon"></span>
            My Groups
          </button>
          <button className="nav-item" onClick={() => navigate("/friends")}>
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

      {/* Main */}
      <main className="main-content">
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ marginBottom: "8px" }}>{group.name}</h1>
          <p style={{ color: "#64748b", fontSize: "16px" }}>
            {group.members.length} members • {expenses.length} expenses
          </p>
        </div>

        {/* Members */}
        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "20px", color: "#1e293b" }}>
            Group Members
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            {group.members.map((member) => (
              <div key={member._id} style={{
                display: "flex",
                alignItems: "center",
                padding: "16px",
                background: "white",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: "1px solid #e5e7eb"
              }}>
                <div style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#667eea",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: "600",
                  marginRight: "12px",
                  fontSize: "14px"
                }}>
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: "500", color: "#1e293b" }}>{member.name}</div>
                  <div style={{ fontSize: "14px", color: "#6b7280" }}>{member.email}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Balances */}
        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "20px", color: "#1e293b" }}>
            Balance Summary
          </h2>
          <div className="cards">
            {balances.map((b) => (
              <div className="card" key={b.user.id} style={{
                backgroundColor: b.amount > 0 ? "#f0fdf4" : b.amount < 0 ? "#fef2f2" : "white",
                borderColor: b.amount > 0 ? "#bbf7d0" : b.amount < 0 ? "#fecaca" : "#e5e7eb"
              }}>
                <h2 style={{ color: b.amount > 0 ? "#166534" : b.amount < 0 ? "#991b1b" : "#1e293b" }}>
                  {b.user.name}
                </h2>
                <p style={{
                  fontSize: "16px",
                  fontWeight: "500",
                  color: b.amount > 0 ? "#166534" : b.amount < 0 ? "#991b1b" : "#6b7280",
                  margin: "4px 0 0 0"
                }}>
                  {b.amount === 0 ? "Settled up" :
                   b.amount > 0 ? `Owes you ₹${Math.abs(b.amount).toFixed(2)}` :
                   `You owe ₹${Math.abs(b.amount).toFixed(2)}`}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Expenses */}
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "20px", color: "#1e293b" }}>
            Expense History
          </h2>
          {expenses.length === 0 ? (
            <div style={{
              textAlign: "center",
              padding: "40px 20px",
              background: "white",
              borderRadius: "8px",
              border: "1px solid #e5e7eb"
            }}>
              <p style={{ color: "#6b7280", margin: "0" }}>No expenses in this group yet.</p>
            </div>
          ) : (
            <div className="cards">
              {expenses.map((expense) => (
                <div className="card" key={expense._id} style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  padding: "20px"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <h3 style={{ margin: "0", fontSize: "18px", color: "#1e293b" }}>{expense.title}</h3>
                    <span style={{
                      background: "#f3f4f6",
                      color: "#374151",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "500"
                    }}>
                      ₹{expense.totalAmount?.toFixed(2) || '0.00'}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "16px", marginBottom: "12px", fontSize: "14px", color: "#6b7280" }}>
                    <span>Paid by {expense.payer?.name || 'Unknown'}</span>
                    <span>•</span>
                    <span>{new Date(expense.createdAt).toLocaleDateString()}</span>
                  </div>

                  {expense.description && (
                    <p style={{
                      margin: "12px 0",
                      color: "#4b5563",
                      fontSize: "14px",
                      padding: "8px 12px",
                      background: "#f9fafb",
                      borderRadius: "6px",
                      borderLeft: "3px solid #667eea"
                    }}>
                      {expense.description}
                    </p>
                  )}

                  <details style={{ marginTop: "16px" }}>
                    <summary style={{
                      cursor: "pointer",
                      fontWeight: "500",
                      color: "#667eea",
                      marginBottom: "8px",
                      fontSize: "14px"
                    }}>
                      Split Details
                    </summary>
                    <div style={{
                      background: "#f9fafb",
                      borderRadius: "6px",
                      padding: "12px",
                      border: "1px solid #e5e7eb"
                    }}>
                      {expense.shares.map((share, index) => (
                        <div key={index} style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "4px 0"
                        }}>
                          <span style={{ fontSize: "14px", color: "#374151" }}>
                            {share.user?.name || 'Unknown'}
                          </span>
                          <span style={{ fontSize: "14px", fontWeight: "500", color: "#1e293b" }}>
                            ₹{share.amount?.toFixed(2) || '0.00'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
