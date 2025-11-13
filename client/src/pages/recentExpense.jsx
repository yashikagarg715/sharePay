import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function RecentExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/expenses/all/user", {
        headers: { 
          Authorization: `Bearer ${localStorage.getItem("token")}` 
        },
      });

      if (!res.ok) throw new Error("Failed to load expenses");

      const data = await res.json();
      setExpenses(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch expenses");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/expenses/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete");

      setExpenses(expenses.filter((exp) => exp._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">💰 SharePay</div>
        <nav className="sidebar-nav">
          <ul>
            <li onClick={() => navigate("/dashboard")}>🏠 Dashboard</li>
            <li onClick={() => navigate("/balances")}>📊 Your Balances</li>
            <li onClick={() => navigate("/add-expense")}>➕ Add Expense</li>
          </ul>
        </nav>
      </aside>

      {/* Content */}
      <main className="main-content fade-in">
        <h1>Recent Expenses</h1>

        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        {expenses.length === 0 && !loading ? (
          <p>No expenses found.</p>
        ) : (
          <table className="expenses-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Amount (₹)</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((exp) => (
                <tr key={exp._id}>
                  <td>{exp.title}</td>
                  <td>{exp.description}</td>
                  <td>{exp.totalAmount}</td>
                  <td>{new Date(exp.date).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(exp._id)}
                    >
                      ❌ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        )}
      </main>
    </div>
  );
}
