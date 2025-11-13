import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [balances, setBalances] = useState([]);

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
    };

    loadData();
  }, [groupId]);

  if (!group) return <p>Loading group...</p>;

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">💰 SharePay</div>
        <nav className="sidebar-nav">
          <ul>
            <li onClick={() => navigate("/groups")}>⬅ Back</li>
          </ul>
        </nav>
      </aside>

      {/* Main */}
      <main className="main-content">
        <h1>{group.name}</h1>

        <h3>Members:</h3>
        <ul>
          {group.members.map((m) => (
            <li key={m._id}>{m.name} ({m.email})</li>
          ))}
        </ul>

        <h3>💸 Equal Money Split:</h3>
        <div className="cards">
          {balances.map((b) => (
            <div className="card" key={b.user.id}>
              <h2>{b.user.name}</h2>
              <p><strong>Amount: ₹</strong>{b.amount}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
