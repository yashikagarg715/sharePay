import { useNavigate } from "react-router-dom";
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">💰 SharePay</div>
        <nav className="sidebar-nav">
          <ul>
            <li onClick={() => navigate("/add-expense")}>➕ Add Expense</li>
            <li onClick={() => navigate("/balances")}>📊 Your Balances</li>
            <li onClick={() => navigate("/expenses")}>📜 Recent Expenses</li>
            <li onClick={() => navigate("/create-group")}>👥 Create Group</li>
            <li onClick={() => navigate("/groups")}>📌 My Groups</li>
          </ul>
        </nav>

        <button className="logout-btn" onClick={logout}>
          🔒 Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <h1>Welcome to Your Dashboard</h1>

        <div className="cards">

          {/* CARD 1 */}
          <div className="card">
            <h2>➕ Add Expense</h2>
            <p>Record a new expense and split with friends.</p>
            <button onClick={() => navigate("/add-expense")}>Add Expense</button>
          </div>

          {/* CARD 2 */}
          <div className="card">
            <h2>📊 Your Balances</h2>
            <p>See how much you owe and how much others owe you.</p>
            <button onClick={() => navigate("/balances")}>View Balances</button>
          </div>

          {/* CARD 3 */}
          <div className="card">
            <h2>📜 Recent Expenses</h2>
            <p>Track your last few expenses quickly.</p>
            <button onClick={() => navigate("/expenses")}>View Expenses</button>
          </div>

          {/* CARD 4 */}
          <div className="card">
            <h2>👥 Create Group</h2>
            <p>Create a new group and split expenses with multiple friends.</p>
            <button onClick={() => navigate("/create-group")}>Create Group</button>
          </div>

          {/* CARD 5 — NEW */}
          <div className="card">
            <h2>📌 My Groups</h2>
            <p>View all your groups, members, and split expenses.</p>
            <button onClick={() => navigate("/groups")}>View Groups</button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
