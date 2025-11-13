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
      
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">💰 SharePay</div>
        <nav className="sidebar-nav">
          <ul>
            <li onClick={() => navigate("/dashboard")}>🏠 Dashboard</li>
            <li onClick={() => navigate("/create-group")}>➕ Create Group</li>
          </ul>
        </nav>
      </aside>

      {/* Main Section */}
      <main className="main-content">
        <h1>Your Groups</h1>

        <div className="cards">
          {groups.length === 0 ? (
            <p>No groups created yet.</p>
          ) : (
            groups.map((g) => (
              <div key={g._id} className="card">
                <h2>{g.name}</h2>
                <p>Members: {g.members.length}</p>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button onClick={() => navigate(`/groups/${g._id}`)}>
                    View Details
                  </button>

                  <button
                    style={{ background: "#facc15", color: "#000" }}
                    onClick={() => navigate(`/create-group?edit=${g._id}`)}
                  >
                    ✏ Edit
                  </button>

                  <button
                    style={{ background: "#ef4444" }}
                    onClick={() => deleteGroup(g._id)}
                  >
                    ❌ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
