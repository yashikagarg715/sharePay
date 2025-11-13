import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function AddExpense() {
  const [form, setForm] = useState({
    title: "",
    totalAmount: "",
    description: "",
    date: "",
    groupId: "",
  });

  const [groups, setGroups] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load groups of logged-in user
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/groups", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        setGroups(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchGroups();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return setError("User not logged in.");

    if (!form.groupId)
      return setError("Please select a group to add this expense.");

    const expenseData = {
      title: form.title,
      description: form.description,
      totalAmount: Number(form.totalAmount),
      payer: user._id,
      date: form.date,
      groupId: form.groupId,
    };

    try {
      const res = await fetch("http://localhost:5000/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(expenseData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert("✅ Expense added successfully!");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">💰 SharePay</div>
        <nav className="sidebar-nav">
          <ul>
            <li onClick={() => navigate("/dashboard")}>🏠 Dashboard</li>
            <li onClick={() => navigate("/balances")}>📊 Your Balances</li>
            <li onClick={() => navigate("/expenses")}>📜 Recent Expenses</li>
            <li onClick={() => navigate("/create-group")}>👥 Create Group</li>
          </ul>
        </nav>
        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/login");
          }}
        >
          🔒 Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content fade-in">
        <div className="expense-card">
          <h1>Add New Expense</h1>
          <p className="small-hint">Fill the details below</p>

          {error && <p className="error-msg">{error}</p>}

          <form className="expense-form" onSubmit={handleSubmit}>
            {/* Group */}
            <label className="form-label">Select Group</label>
            <select
              name="groupId"
              className="form-input"
              value={form.groupId}
              onChange={handleChange}
              required
            >
              <option value="">-- Select Group --</option>
              {groups.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.name}
                </option>
              ))}
            </select>

            {/* Title */}
            <label className="form-label">Title</label>
            <input
              type="text"
              name="title"
              className="form-input"
              placeholder="E.g. Dinner at Pizza Hut"
              value={form.title}
              onChange={handleChange}
              required
            />

            {/* Amount */}
            <label className="form-label">Amount (₹)</label>
            <input
              type="number"
              name="totalAmount"
              className="form-input"
              placeholder="E.g. 1200"
              value={form.totalAmount}
              onChange={handleChange}
              required
            />

            {/* Description */}
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-input textarea"
              placeholder="Optional"
              value={form.description}
              onChange={handleChange}
            ></textarea>

            {/* Date */}
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              className="form-input"
              value={form.date}
              onChange={handleChange}
              required
            />

            <div className="button-group">
              <button
                type="button"
                className="btn secondary"
                onClick={() => navigate("/dashboard")}
              >
                ⬅ Back
              </button>

              <button type="submit" className="btn primary">
                💾 Save Expense
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AddExpense;
