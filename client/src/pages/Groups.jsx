import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const navigate = useNavigate();

  // Fetch Groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/groups", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const data = await res.json();
        setGroups(data);
      } catch (err) {
        console.error("Error fetching groups:", err);
      }
    };

    fetchGroups();
  }, []);

  // Delete Group
  const deleteGroup = async (id) => {
    if (!window.confirm("Delete this group?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/groups/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Remove from UI
      setGroups((prev) => prev.filter((g) => g._id !== id));
      alert("Group deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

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

      {/* Main Section */}
      <main className="main-content">
        <h1>Your Groups</h1>

        <div className="groups-grid">
          {groups.length === 0 ? (
            <p>No groups created yet.</p>
          ) : (
            groups.map((g) => (
              <div key={g._id} className="group-card" onClick={() => navigate(`/groups/${g._id}`)}>
                <div className="group-icon"></div>
                <div className="group-content">
                  <h3>{g.name}</h3>
                  <p><strong>Members:</strong></p>
                  <ul style={{ paddingLeft: '20px', margin: '5px 0' }}>
                    {g.members.map(m => (
                      <li key={m._id} style={{ fontSize: '14px', color: '#64748b' }}>
                        {m.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          )}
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
